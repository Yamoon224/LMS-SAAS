import * as nodemailer from "nodemailer";

import { BullMqNotificationQueueAdapter } from "./bullmq-notification-queue.adapter";
import { HttpSmsSenderAdapter } from "./http-sms-sender.adapter";
import { HttpWhatsappSenderAdapter } from "./http-whatsapp-sender.adapter";
import { NodemailerEmailSenderAdapter } from "./nodemailer-email-sender.adapter";
import { NotificationPrismaRepository } from "./notification.prisma-repository";
import { NotificationProcessor } from "./notification.processor";
import { TemplateOverridePrismaRepository } from "./template-override.prisma-repository";

jest.mock("nodemailer", () => ({ createTransport: jest.fn() }));

describe("BullMqNotificationQueueAdapter", () => {
  const queue = { add: jest.fn(), getJobCounts: jest.fn() };
  const adapter = new BullMqNotificationQueueAdapter(queue as never);

  it("enqueue ajoute un job 'send' avec retry exponentiel", async () => {
    await adapter.enqueue({ notificationId: "n1" } as never);
    expect(queue.add).toHaveBeenCalledWith(
      "send",
      { notificationId: "n1" },
      { attempts: 5, backoff: { type: "exponential", delay: 10_000 }, removeOnComplete: true, removeOnFail: false },
    );
  });

  it("getStats normalise les compteurs manquants à 0", async () => {
    queue.getJobCounts.mockResolvedValue({ waiting: 3, failed: 1 });
    expect(await adapter.getStats()).toEqual({ waiting: 3, active: 0, delayed: 0, failed: 1, paused: 0 });
    expect(queue.getJobCounts).toHaveBeenCalledWith("waiting", "active", "delayed", "failed", "paused");
  });
});

describe("NotificationProcessor", () => {
  it("déclenche l'envoi pour le notificationId du job et propage l'échec", async () => {
    const uc = { execute: jest.fn().mockResolvedValue(undefined) };
    const processor = new NotificationProcessor(uc as never);
    await processor.process({ data: { notificationId: "n1" }, attemptsMade: 2 } as never);
    expect(uc.execute).toHaveBeenCalledWith("n1");
    uc.execute.mockRejectedValueOnce(new Error("smtp down"));
    await expect(processor.process({ data: { notificationId: "n2" }, attemptsMade: 0 } as never)).rejects.toThrow("smtp down");
  });
});

describe("HttpSmsSenderAdapter", () => {
  const integrations = { resolve: jest.fn() };
  const adapter = new HttpSmsSenderAdapter(integrations as never);
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    (global as never as { fetch: unknown }).fetch = fetchMock;
  });

  it("n'émet aucune requête si la passerelle n'est pas configurée", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "", apiKey: "k" });
    await adapter.send({ to: "+221", body: "hi" });
    expect(integrations.resolve).toHaveBeenCalledWith("SMS_GATEWAY");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("POST JSON avec Bearer", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "https://sms.test/send", apiKey: "secret", senderId: "LMS" });
    fetchMock.mockResolvedValue({ ok: true });
    await adapter.send({ to: "+221", body: "hi" });
    expect(fetchMock).toHaveBeenCalledWith("https://sms.test/send", {
      method: "POST",
      headers: { Authorization: "Bearer secret", "Content-Type": "application/json" },
      body: JSON.stringify({ to: "+221", from: "LMS", message: "hi" }),
    });
  });

  it("erreur HTTP : lève avec statut et corps, sans exposer la clé", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "https://sms.test", apiKey: "secret" });
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => "boom" });
    const err = await adapter.send({ to: "1", body: "b" }).catch((e: Error) => e);
    expect((err as Error).message).toContain("500");
    expect((err as Error).message).toContain("boom");
    expect((err as Error).message).not.toContain("secret");
  });

  it("propage une erreur réseau", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "https://sms.test", apiKey: "k" });
    fetchMock.mockRejectedValue(new Error("ECONNRESET"));
    await expect(adapter.send({ to: "1", body: "b" })).rejects.toThrow("ECONNRESET");
  });
});

describe("HttpWhatsappSenderAdapter", () => {
  const integrations = { resolve: jest.fn() };
  const adapter = new HttpWhatsappSenderAdapter(integrations as never);
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    (global as never as { fetch: unknown }).fetch = fetchMock;
  });

  it.each([
    [{ apiUrl: "u", apiKey: "k" }, true],
    [{ apiUrl: "u", apiKey: "" }, false],
    [{ apiUrl: "", apiKey: "k" }, false],
  ])("isEnabled(%j) = %s", async (cfg, expected) => {
    integrations.resolve.mockResolvedValue(cfg);
    expect(await adapter.isEnabled()).toBe(expected);
    expect(integrations.resolve).toHaveBeenCalledWith("WHATSAPP");
  });

  it("désactivée : aucune requête", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "u", apiKey: "" });
    await adapter.send({ to: "1", body: "b" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("envoie, senderId vide omis du JSON", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "https://wa.test", apiKey: "k", senderId: "" });
    fetchMock.mockResolvedValue({ ok: true });
    await adapter.send({ to: "+1", body: "yo" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://wa.test");
    expect(init.headers.Authorization).toBe("Bearer k");
    expect(init.body).toBe(JSON.stringify({ to: "+1", message: "yo" }));
  });

  it("erreur HTTP : corps tronqué à 300 caractères", async () => {
    integrations.resolve.mockResolvedValue({ apiUrl: "https://wa.test", apiKey: "k", senderId: "S" });
    fetchMock.mockResolvedValue({ ok: false, status: 429, text: async () => "x".repeat(1000) });
    const err = (await adapter.send({ to: "1", body: "b" }).catch((e: Error) => e)) as Error;
    expect(err.message).toContain("429");
    expect(err.message.length).toBeLessThan(400);
  });
});

describe("NodemailerEmailSenderAdapter", () => {
  const sendMail = jest.fn().mockResolvedValue(undefined);
  const close = jest.fn();
  const createTransport = nodemailer.createTransport as unknown as jest.Mock;
  const integrations = { resolve: jest.fn() };
  let adapter: NodemailerEmailSenderAdapter;

  beforeEach(() => {
    sendMail.mockClear();
    close.mockClear();
    createTransport.mockReset().mockReturnValue({ sendMail, close });
    integrations.resolve.mockReset();
    adapter = new NodemailerEmailSenderAdapter(integrations as never);
  });

  it("crée le transporteur depuis la config et envoie avec pièces jointes", async () => {
    integrations.resolve.mockResolvedValue({
      host: "smtp.test", port: "2525", secure: "true", user: "u", password: "p", fromAddress: "a@b.c",
    });
    await adapter.send({
      to: "x@y.z",
      subject: "S",
      body: "B",
      attachments: [{ filename: "f.pdf", content: Buffer.from("%PDF"), contentType: "application/pdf" }],
    } as never);
    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.test", port: 2525, secure: true, auth: { user: "u", pass: "p" },
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: "a@b.c",
      to: "x@y.z",
      subject: "S",
      text: "B",
      attachments: [{ filename: "f.pdf", content: Buffer.from("%PDF"), contentType: "application/pdf" }],
    });
  });

  it("valeurs par défaut, sans auth ni pièces jointes", async () => {
    integrations.resolve.mockResolvedValue({});
    await adapter.send({ to: "x@y.z", subject: "S", body: "B" });
    expect(createTransport).toHaveBeenCalledWith({ host: "localhost", port: 587, secure: false, auth: undefined });
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ from: "no-reply@votredomaine.local", attachments: undefined }));
  });

  it("réutilise le transporteur si la config est inchangée, le recrée (et ferme l'ancien) sinon", async () => {
    integrations.resolve.mockResolvedValue({ host: "a" });
    await adapter.send({ to: "1", subject: "s", body: "b" });
    await adapter.send({ to: "2", subject: "s", body: "b" });
    expect(createTransport).toHaveBeenCalledTimes(1);
    integrations.resolve.mockResolvedValue({ host: "b" });
    await adapter.send({ to: "3", subject: "s", body: "b" });
    expect(createTransport).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("propage l'erreur SMTP", async () => {
    integrations.resolve.mockResolvedValue({});
    sendMail.mockRejectedValueOnce(new Error("550 rejected"));
    await expect(adapter.send({ to: "1", subject: "s", body: "b" })).rejects.toThrow("550 rejected");
  });
});

describe("NotificationPrismaRepository", () => {
  const delegate = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() };
  const repo = new NotificationPrismaRepository({ notification: delegate } as never);
  const createdAt = new Date("2025-01-01");
  const record = {
    id: "n1", tenantId: "t1", recipientUserId: "u1", channel: "EMAIL", templateKey: "k", locale: "fr",
    payload: { a: 1 }, status: "PENDING", errorMessage: null, createdAt, sentAt: null, readAt: null,
  };
  beforeEach(() => Object.values(delegate).forEach((f) => f.mockReset()));

  it("findById : mappe vers le domaine ou renvoie null", async () => {
    delegate.findUnique.mockResolvedValueOnce(record);
    const n = await repo.findById("n1");
    expect(delegate.findUnique).toHaveBeenCalledWith({ where: { id: "n1" } });
    expect(n?.toSnapshot()).toMatchObject({ id: "n1", tenantId: "t1", recipientUserId: "u1", channel: "EMAIL", payload: { a: 1 } });
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("zz")).toBeNull();
  });

  it("listForRecipient : filtre sur le destinataire, tri décroissant", async () => {
    delegate.findMany.mockResolvedValue([record]);
    const res = await repo.listForRecipient("u1");
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { recipientUserId: "u1", status: undefined, readAt: undefined },
      orderBy: { createdAt: "desc" },
    });
    expect(res).toHaveLength(1);
  });

  it("listForRecipient : filtres statut et non lues", async () => {
    delegate.findMany.mockResolvedValue([]);
    await repo.listForRecipient("u1", { status: "SENT", unreadOnly: true } as never);
    expect(delegate.findMany.mock.calls[0][0].where).toEqual({ recipientUserId: "u1", status: "SENT", readAt: null });
  });

  it("create persiste les champs et mappe", async () => {
    delegate.create.mockResolvedValue(record);
    const res = await repo.create({
      tenantId: "t1", recipientUserId: "u1", channel: "EMAIL", templateKey: "k", locale: "fr", payload: { a: 1 },
    } as never);
    expect(delegate.create).toHaveBeenCalledWith({
      data: { tenantId: "t1", recipientUserId: "u1", channel: "EMAIL", templateKey: "k", locale: "fr", payload: { a: 1 } },
    });
    expect(res.toSnapshot().id).toBe("n1");
  });

  it("save met à jour statut, erreur et dates par id", async () => {
    const sentAt = new Date();
    const notification = {
      toSnapshot: () => ({ id: "n1", status: "FAILED", errorMessage: "x", sentAt, readAt: null }),
    };
    await repo.save(notification as never);
    expect(delegate.update).toHaveBeenCalledWith({
      where: { id: "n1" },
      data: { status: "FAILED", errorMessage: "x", sentAt, readAt: null },
    });
  });
});

describe("TemplateOverridePrismaRepository", () => {
  const delegate = { findUnique: jest.fn(), findMany: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() };
  const repo = new TemplateOverridePrismaRepository({ notificationTemplateOverride: delegate } as never);
  const select = { templateKey: true, locale: true, subject: true, body: true, updatedAt: true };

  it("find utilise la clé composite", async () => {
    delegate.findUnique.mockResolvedValue({ subject: "s" });
    expect(await repo.find("k", "fr")).toEqual({ subject: "s" });
    expect(delegate.findUnique).toHaveBeenCalledWith({ where: { templateKey_locale: { templateKey: "k", locale: "fr" } }, select });
  });

  it("listAll / upsert / remove", async () => {
    delegate.findMany.mockResolvedValue(["x"]);
    expect(await repo.listAll()).toEqual(["x"]);
    expect(delegate.findMany).toHaveBeenCalledWith({ select });
    await repo.upsert("k", "fr", "S", "B");
    expect(delegate.upsert).toHaveBeenCalledWith({
      where: { templateKey_locale: { templateKey: "k", locale: "fr" } },
      create: { templateKey: "k", locale: "fr", subject: "S", body: "B" },
      update: { subject: "S", body: "B" },
    });
    await repo.remove("k", "fr");
    expect(delegate.deleteMany).toHaveBeenCalledWith({ where: { templateKey: "k", locale: "fr" } });
  });
});
