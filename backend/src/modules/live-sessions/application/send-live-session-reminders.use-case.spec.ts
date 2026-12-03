import type { EventEmitter2 } from "@nestjs/event-emitter";

import { LiveSessionStatus } from "../domain/live-session-status";
import { LiveSession } from "../domain/live-session.entity";
import type {
  LiveSessionRepositoryPort,
  ReminderCandidate,
} from "../domain/live-session.repository.port";

import { SendLiveSessionRemindersUseCase } from "./send-live-session-reminders.use-case";

const START = new Date("2026-12-10T10:00:00Z");

function session(): LiveSession {
  return LiveSession.fromPersistence({
    id: "s1",
    tenantId: "t1",
    courseId: "c1",
    moduleId: null,
    title: "Atelier",
    startAt: START,
    durationMinutes: 60,
    timezone: "Africa/Abidjan",
    status: LiveSessionStatus.SCHEDULED,
    meetLink: "https://meet.example/x",
    googleEventId: "g1",
    capacity: null,
    replayUrl: null,
    createdAt: new Date("2026-11-01T00:00:00Z"),
  });
}

function setup(candidate: Partial<ReminderCandidate> = {}, claim = true) {
  const repo = {
    listReminderCandidates: jest
      .fn()
      .mockResolvedValue([
        { session: session(), dayBeforeSent: false, hourBeforeSent: false, ...candidate },
      ]),
    claimReminder: jest.fn().mockResolvedValue(claim),
  } as unknown as jest.Mocked<LiveSessionRepositoryPort>;
  const emit = jest.fn();
  const useCase = new SendLiveSessionRemindersUseCase(repo, { emit } as unknown as EventEmitter2);
  return { useCase, repo, emit };
}

describe("SendLiveSessionRemindersUseCase (ENT-56)", () => {
  it("émet le rappel J-1 avec l'invitation .ics après l'avoir réservé", async () => {
    const { useCase, repo, emit } = setup();
    const now = new Date(START.getTime() - 20 * 3_600_000);

    await expect(useCase.execute(now)).resolves.toBe(1);

    expect(repo.claimReminder).toHaveBeenCalledWith("s1", "DAY_BEFORE", now);
    const [name, event] = emit.mock.calls[0];
    expect(name).toBe("live-session.reminder");
    expect(event).toMatchObject({
      liveSessionId: "s1",
      courseId: "c1",
      kind: "DAY_BEFORE",
      meetLink: "https://meet.example/x",
      timezone: "Africa/Abidjan",
      ics: { filename: "session-s1.ics", content: expect.stringContaining("BEGIN:VCALENDAR") },
    });
  });

  it("émet H-1 à une heure du début", async () => {
    const { useCase, emit } = setup({ dayBeforeSent: true });
    await useCase.execute(new Date(START.getTime() - 50 * 60_000));
    expect(emit.mock.calls.map(([, event]) => event.kind)).toEqual(["HOUR_BEFORE"]);
  });

  it("n'émet rien quand un autre passage a déjà réservé le rappel (idempotence)", async () => {
    const { useCase, emit } = setup({}, false);
    await expect(useCase.execute(new Date(START.getTime() - 20 * 3_600_000))).resolves.toBe(0);
    expect(emit).not.toHaveBeenCalled();
  });

  it("n'interroge pas la réservation quand aucun rappel n'est dû", async () => {
    const { useCase, repo, emit } = setup();
    await useCase.execute(new Date(START.getTime() - 100 * 3_600_000));
    expect(repo.claimReminder).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("une erreur sur un rappel n'empêche pas le suivant", async () => {
    const { useCase, repo, emit } = setup({ dayBeforeSent: false, hourBeforeSent: false });
    // fenêtre où seuls H-1 est dû : on force deux candidats
    (repo.listReminderCandidates as jest.Mock).mockResolvedValue([
      { session: session(), dayBeforeSent: true, hourBeforeSent: false },
      { session: session(), dayBeforeSent: true, hourBeforeSent: false },
    ]);
    (repo.claimReminder as jest.Mock)
      .mockRejectedValueOnce(new Error("db"))
      .mockResolvedValueOnce(true);
    await expect(useCase.execute(new Date(START.getTime() - 30 * 60_000))).resolves.toBe(1);
    expect(emit).toHaveBeenCalledTimes(1);
  });
});
