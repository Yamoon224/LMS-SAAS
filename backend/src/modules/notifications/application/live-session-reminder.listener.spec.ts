import type { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";

import { NotificationChannel } from "../domain/notification-channel";

import { LiveSessionReminderListener } from "./live-session-reminder.listener";

const ICS = { filename: "session-s1.ics", content: "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n" };
const event = (kind: "DAY_BEFORE" | "HOUR_BEFORE") =>
  ({
    liveSessionId: "s1",
    courseId: "c1",
    title: "Atelier",
    startAt: new Date("2026-12-10T10:00:00Z"),
    meetLink: "https://meet.example/x",
    kind,
    timezone: "Africa/Abidjan",
    ics: ICS,
  }) as never;

function setup() {
  const notify = { execute: jest.fn().mockResolvedValue(undefined) };
  const enrollments = {
    listForCourse: jest.fn().mockResolvedValue([
      { userId: "u1", hasContentAccess: () => true },
      { userId: "u2", hasContentAccess: () => false },
    ]),
  };
  const listener = new LiveSessionReminderListener(
    notify as never,
    enrollments as unknown as EnrollmentsFacade,
  );
  return { listener, notify };
}

describe("LiveSessionReminderListener (ENT-56)", () => {
  it("envoie e-mail (avec .ics) et WhatsApp aux seuls inscrits avec accès", async () => {
    const { listener, notify } = setup();
    await listener.handle(event("DAY_BEFORE"));

    expect(notify.execute).toHaveBeenCalledTimes(2);
    const email = notify.execute.mock.calls.find(
      ([input]) => input.channel === NotificationChannel.EMAIL,
    )?.[0];
    expect(email).toMatchObject({
      userId: "u1",
      templateKey: "live-session.reminder-day",
      payload: { ics: ICS, meetLink: "https://meet.example/x" },
    });
    const whatsapp = notify.execute.mock.calls.find(
      ([input]) => input.channel === NotificationChannel.WHATSAPP,
    )?.[0];
    expect(whatsapp.userId).toBe("u1");
    expect(whatsapp.payload.ics).toBeUndefined();
  });

  it("utilise le gabarit H-1 pour le rappel d'une heure", async () => {
    const { listener, notify } = setup();
    await listener.handle(event("HOUR_BEFORE"));
    expect(
      notify.execute.mock.calls.every(
        ([input]) => input.templateKey === "live-session.reminder-hour",
      ),
    ).toBe(true);
  });

  it("l'échec d'un canal n'empêche pas l'autre", async () => {
    const { listener, notify } = setup();
    notify.execute.mockRejectedValueOnce(new Error("queue down"));
    await expect(listener.handle(event("DAY_BEFORE"))).resolves.toBeUndefined();
    expect(notify.execute).toHaveBeenCalledTimes(2);
  });
});
