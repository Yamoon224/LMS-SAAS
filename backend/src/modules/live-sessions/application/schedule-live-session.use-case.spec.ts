import type { AttendanceRepositoryPort } from "../domain/attendance.repository.port";
import type { CoursesFacade } from "@modules/courses/courses.facade";
import type { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import type { UsersFacade } from "@modules/users/users.facade";
import type { EventEmitter2 } from "@nestjs/event-emitter";

import type { LiveSessionRepositoryPort } from "../domain/live-session.repository.port";
import type { VideoConferenceProviderPort } from "../domain/video-conference-provider.port";

import { buildLiveSession } from "./live-session-test-helpers";
import { ScheduleLiveSessionUseCase } from "./schedule-live-session.use-case";

describe("ScheduleLiveSessionUseCase", () => {
  const input = {
    courseId: "c1",
    moduleId: "m1",
    title: "Webinaire",
    startAt: new Date("2026-03-15T10:00:00Z"),
    durationMinutes: 60,
    timezone: "Africa/Abidjan",
    capacity: 20,
  };

  function build(enrollments: Array<{ userId: string; access: boolean }>, users: Record<string, { email: string } | null>) {
    const session = buildLiveSession();
    const repo = {
      create: jest.fn().mockResolvedValue(session),
      save: jest.fn().mockResolvedValue(undefined),
    } as unknown as LiveSessionRepositoryPort;
    const provider = {
      createEvent: jest.fn().mockResolvedValue({ meetLink: "https://meet/x", providerEventId: "g1" }),
      cancelEvent: jest.fn().mockResolvedValue(undefined),
    } as unknown as VideoConferenceProviderPort;
    const courses = { findById: jest.fn().mockResolvedValue({ tenantId: "t1" }) } as unknown as CoursesFacade;
    const enrollmentsFacade = {
      listForCourse: jest
        .fn()
        .mockResolvedValue(enrollments.map((e) => ({ userId: e.userId, hasContentAccess: () => e.access }))),
    } as unknown as EnrollmentsFacade;
    const usersFacade = {
      findById: jest.fn().mockImplementation((id: string) => Promise.resolve(users[id] ? { id, ...users[id] } : null)),
    } as unknown as UsersFacade;
    const emitter = { emit: jest.fn() } as unknown as EventEmitter2;
    const attendance = { register: jest.fn().mockResolvedValue(undefined) } as unknown as AttendanceRepositoryPort;
    const useCase = new ScheduleLiveSessionUseCase(repo, provider, courses, enrollmentsFacade, usersFacade, emitter, attendance);
    return { useCase, session, repo, provider, courses, usersFacade, emitter, attendance };
  }

  it("inscrit d'office les apprenants actifs (défaut) et respecte la capacité", async () => {
    const { useCase, attendance, session } = build(
      [{ userId: "u1", access: true }, { userId: "u2", access: true }, { userId: "u3", access: true }],
      { u1: { email: "a@ex.com" }, u2: { email: "b@ex.com" }, u3: { email: "c@ex.com" } },
    );
    jest.spyOn(session, "capacity", "get").mockReturnValue(2);
    await useCase.execute({ ...input, capacity: 2 });
    expect(attendance.register).toHaveBeenCalledTimes(2);
    expect(attendance.register).toHaveBeenCalledWith(session.id, "u1");
    expect(attendance.register).toHaveBeenCalledWith(session.id, "u2");
  });

  it("n'inscrit personne quand autoRegister vaut false (les invitations partent quand même)", async () => {
    const { useCase, attendance, provider } = build([{ userId: "u1", access: true }], { u1: { email: "a@ex.com" } });
    await useCase.execute({ ...input, autoRegister: false });
    expect(attendance.register).not.toHaveBeenCalled();
    expect(provider.createEvent).toHaveBeenCalledWith(expect.objectContaining({ attendeeEmails: ["a@ex.com"] }));
  });

  it("crée la session avec le tenant du cours, invite uniquement les inscrits actifs existants et publie l'événement", async () => {
    const { useCase, session, repo, provider, usersFacade, emitter } = build(
      [
        { userId: "u1", access: true },
        { userId: "u2", access: false },
        { userId: "u3", access: true },
      ],
      { u1: { email: "a@ex.com" }, u2: { email: "b@ex.com" }, u3: null },
    );

    const result = await useCase.execute(input);

    expect(result).toBe(session);
    expect(repo.create).toHaveBeenCalledWith({
      tenantId: "t1",
      courseId: "c1",
      moduleId: "m1",
      title: "Webinaire",
      startAt: input.startAt,
      durationMinutes: 60,
      timezone: "Africa/Abidjan",
      capacity: 20,
    });
    expect(usersFacade.findById).toHaveBeenCalledTimes(2);
    expect(provider.createEvent).toHaveBeenCalledWith({
      title: "Webinaire",
      startAt: input.startAt,
      durationMinutes: 60,
      timezone: "Africa/Abidjan",
      attendeeEmails: ["a@ex.com"],
      tenantId: "t1",
    });
    expect(session.meetLink).toBe("https://meet/x");
    expect(session.toSnapshot().googleEventId).toBe("g1");
    expect(repo.save).toHaveBeenCalledWith(session);
    expect(emitter.emit).toHaveBeenCalledWith(
      "live-session.scheduled",
      expect.objectContaining({
        liveSessionId: "s1",
        courseId: "c1",
        title: "Webinaire",
        startAt: input.startAt,
        meetLink: "https://meet/x",
        timezone: "Africa/Abidjan",
        // ENT-56 : l'invitation .ics accompagne l'événement.
        ics: { filename: "session-s1.ics", content: expect.stringContaining("SUMMARY:Webinaire") },
      }),
    );
  });

  it("envoie une liste d'invités vide quand personne n'est inscrit", async () => {
    const { useCase, provider } = build([], {});
    await useCase.execute(input);
    expect(provider.createEvent).toHaveBeenCalledWith(expect.objectContaining({ attendeeEmails: [] }));
  });
  it("n'enregistre aucune session quand le fournisseur de visioconférence échoue", async () => {
    const { useCase, provider, repo, emitter } = build([], {});
    (provider.createEvent as jest.Mock).mockRejectedValue(new Error("No key or keyFile set."));
    await expect(useCase.execute(input)).rejects.toThrow("No key or keyFile set.");
    expect(repo.create).not.toHaveBeenCalled();
    expect(repo.save).not.toHaveBeenCalled();
    expect(emitter.emit).not.toHaveBeenCalled();
  });

  it("annule l'événement du fournisseur quand l'enregistrement de la session échoue", async () => {
    const { useCase, provider, repo } = build([], {});
    (repo.create as jest.Mock).mockRejectedValue(new Error("base indisponible"));
    await expect(useCase.execute(input)).rejects.toThrow("base indisponible");
    expect(provider.cancelEvent).toHaveBeenCalledWith("g1", "t1");
  });

  it("propage l'erreur d'origine même si l'annulation de compensation échoue", async () => {
    const { useCase, provider, repo } = build([], {});
    (provider.cancelEvent as jest.Mock).mockRejectedValue(new Error("annulation impossible"));
    (repo.create as jest.Mock).mockRejectedValue(new Error("base indisponible"));
    await expect(useCase.execute(input)).rejects.toThrow("base indisponible");
  });
});
