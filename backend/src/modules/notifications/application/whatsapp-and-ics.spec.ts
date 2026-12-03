import type { UsersFacade } from "@modules/users/users.facade";

import { NotificationChannel } from "../domain/notification-channel";
import { NotificationStatus } from "../domain/notification-status";
import { Notification } from "../domain/notification.entity";
import { renderTemplate } from "../domain/notification-template";
import { HttpWhatsappSenderAdapter } from "../infrastructure/http-whatsapp-sender.adapter";

import { NotifyUserUseCase } from "./notify-user.use-case";
import { SendNotificationUseCase } from "./send-notification.use-case";

function notification(
  channel: NotificationChannel,
  payload: Record<string, unknown> = {},
): Notification {
  return Notification.fromPersistence({
    id: "n1",
    tenantId: "t1",
    recipientUserId: "u1",
    channel,
    templateKey: "live-session.reminder-hour",
    locale: "fr",
    payload: {
      sessionTitle: "Atelier",
      startAt: "12/12/2026 10:00",
      meetLink: "https://meet.example/x",
      ...payload,
    },
    status: NotificationStatus.PENDING,
    errorMessage: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    sentAt: null,
    readAt: null,
  });
}

function sendSetup(phone: string | null = "+2250100000000") {
  const stored: { current: Notification } = { current: notification(NotificationChannel.EMAIL) };
  const repo = {
    findById: jest.fn(async () => stored.current),
    save: jest.fn().mockResolvedValue(undefined),
  };
  const email = { send: jest.fn().mockResolvedValue(undefined) };
  const sms = { send: jest.fn() };
  const whatsapp = { isEnabled: jest.fn(), send: jest.fn().mockResolvedValue(undefined) };
  const overrides = { find: jest.fn().mockResolvedValue(null) };
  const users = {
    findById: jest.fn().mockResolvedValue({ id: "u1", email: "awa@example.com", phone }),
  };
  const useCase = new SendNotificationUseCase(
    repo as never,
    email as never,
    sms as never,
    whatsapp as never,
    overrides as never,
    users as unknown as UsersFacade,
  );
  return { useCase, stored, email, sms, whatsapp };
}

describe("SendNotificationUseCase - .ics et WhatsApp (ENT-56)", () => {
  it("joint le fichier .ics de la charge utile à l'e-mail", async () => {
    const { useCase, stored, email } = sendSetup();
    stored.current = notification(NotificationChannel.EMAIL, {
      ics: { filename: "session-1.ics", content: "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n" },
    });
    await useCase.execute("n1");
    const request = email.send.mock.calls[0][0];
    expect(request.attachments).toEqual([
      {
        filename: "session-1.ics",
        content: "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n",
        contentType: expect.stringContaining("text/calendar"),
      },
    ]);
  });

  it("n'ajoute aucune pièce jointe sans .ics, ou si la charge utile est mal formée", async () => {
    const { useCase, stored, email } = sendSetup();
    await useCase.execute("n1");
    expect(email.send.mock.calls[0][0].attachments).toBeUndefined();
    stored.current = notification(NotificationChannel.EMAIL, { ics: { filename: 42 } });
    await useCase.execute("n1");
    expect(email.send.mock.calls[1][0].attachments).toBeUndefined();
  });

  it("envoie un message WhatsApp au numéro du destinataire", async () => {
    const { useCase, stored, whatsapp, sms } = sendSetup();
    stored.current = notification(NotificationChannel.WHATSAPP);
    await useCase.execute("n1");
    expect(whatsapp.send).toHaveBeenCalledWith({
      to: "+2250100000000",
      body: expect.stringContaining("Atelier"),
    });
    expect(sms.send).not.toHaveBeenCalled();
    expect(stored.current.status).toBe(NotificationStatus.SENT);
  });

  it("échoue un message WhatsApp sans numéro de téléphone", async () => {
    const { useCase, stored, whatsapp } = sendSetup(null);
    stored.current = notification(NotificationChannel.WHATSAPP);
    await expect(useCase.execute("n1")).rejects.toThrow("sans numéro de téléphone");
    expect(whatsapp.send).not.toHaveBeenCalled();
  });
});

describe("NotifyUserUseCase - WhatsApp désactivé par défaut", () => {
  function setup(user: { phone: string | null }, enabled: boolean) {
    const enqueue = { execute: jest.fn().mockResolvedValue(undefined) };
    const users = {
      findById: jest
        .fn()
        .mockResolvedValue({ tenantId: "t1", fullName: "Awa Diop", locale: "fr", ...user }),
    };
    const whatsapp = { isEnabled: jest.fn().mockResolvedValue(enabled), send: jest.fn() };
    const useCase = new NotifyUserUseCase(
      enqueue as never,
      users as unknown as UsersFacade,
      whatsapp as never,
    );
    return { useCase, enqueue };
  }
  const input = {
    userId: "u1",
    templateKey: "k",
    payload: {},
    channel: NotificationChannel.WHATSAPP,
  };

  it("n'enfile rien quand la passerelle n'est pas configurée", async () => {
    const { useCase, enqueue } = setup({ phone: "+225" }, false);
    await useCase.execute(input);
    expect(enqueue.execute).not.toHaveBeenCalled();
  });

  it("n'enfile rien quand le destinataire n'a pas de numéro", async () => {
    const { useCase, enqueue } = setup({ phone: null }, true);
    await useCase.execute(input);
    expect(enqueue.execute).not.toHaveBeenCalled();
  });

  it("enfile le message quand la passerelle est active et le numéro connu", async () => {
    const { useCase, enqueue } = setup({ phone: "+225" }, true);
    await useCase.execute(input);
    expect(enqueue.execute).toHaveBeenCalledWith(
      expect.objectContaining({ channel: NotificationChannel.WHATSAPP }),
    );
  });

  it("l'e-mail n'interroge pas la passerelle WhatsApp", async () => {
    const { useCase, enqueue } = setup({ phone: null }, false);
    await useCase.execute({ userId: "u1", templateKey: "k", payload: {} });
    expect(enqueue.execute).toHaveBeenCalledTimes(1);
  });
});

describe("HttpWhatsappSenderAdapter", () => {
  const ORIGINAL_FETCH = global.fetch;
  afterEach(() => {
    global.fetch = ORIGINAL_FETCH;
  });

  const integrations = (values: Record<string, string>) => ({
    resolve: jest.fn().mockResolvedValue(values),
  });

  it("est désactivée sans URL ni clé, et n'émet aucune requête", async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const adapter = new HttpWhatsappSenderAdapter(
      integrations({ apiUrl: "", apiKey: "", senderId: "" }) as never,
    );
    await expect(adapter.isEnabled()).resolves.toBe(false);
    await adapter.send({ to: "+225", body: "x" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("poste le message à la passerelle configurée avec la clé en Bearer", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, text: async () => "" });
    global.fetch = fetchMock as unknown as typeof fetch;
    const adapter = new HttpWhatsappSenderAdapter(
      integrations({ apiUrl: "https://wa.example/send", apiKey: "k", senderId: "LMS" }) as never,
    );
    await expect(adapter.isEnabled()).resolves.toBe(true);
    await adapter.send({ to: "+225", body: "Bonjour" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://wa.example/send");
    expect(init.headers.Authorization).toBe("Bearer k");
    expect(JSON.parse(init.body)).toEqual({ to: "+225", from: "LMS", message: "Bonjour" });
  });

  it("lève une erreur si la passerelle répond en échec (nouvelle tentative par la file)", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => "boom",
      }) as unknown as typeof fetch;
    const adapter = new HttpWhatsappSenderAdapter(
      integrations({ apiUrl: "https://wa.example/send", apiKey: "k" }) as never,
    );
    await expect(adapter.send({ to: "+225", body: "x" })).rejects.toThrow("500");
  });
});

describe("gabarits de rappel de session live", () => {
  const payload = {
    sessionTitle: "Atelier",
    startAt: "12/12/2026 10:00",
    meetLink: "https://meet.example/x",
  };
  it.each(["live-session.reminder-day", "live-session.reminder-hour"])(
    "%s existe en français et en anglais",
    (key) => {
      expect(renderTemplate(key, "fr", payload).body).toContain("Atelier");
      expect(renderTemplate(key, "en", payload).body).toContain("https://meet.example/x");
    },
  );
});
