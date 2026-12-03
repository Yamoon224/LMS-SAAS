import * as nodemailer from "nodemailer";

import { NodemailerSmtpTesterAdapter } from "./nodemailer-smtp-tester.adapter";

jest.mock("nodemailer", () => ({ createTransport: jest.fn() }));

const config = { host: "smtp.x.io", port: 587, secure: false, user: "me", password: "pw", fromAddress: "noreply@x.io" };

function mockTransport() {
  const transporter = { verify: jest.fn().mockResolvedValue(true), sendMail: jest.fn().mockResolvedValue({}), close: jest.fn() };
  (nodemailer.createTransport as jest.Mock).mockReturnValue(transporter);
  return transporter;
}

describe("NodemailerSmtpTesterAdapter", () => {
  beforeEach(() => jest.clearAllMocks());

  it("verifie la connexion puis envoie le message d'essai avec timeouts bornes", async () => {
    const t = mockTransport();
    await new NodemailerSmtpTesterAdapter().sendTest(config, "dest@x.io");
    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: "smtp.x.io",
      port: 587,
      secure: false,
      auth: { user: "me", pass: "pw" },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });
    expect(t.verify).toHaveBeenCalled();
    expect(t.sendMail).toHaveBeenCalledWith(expect.objectContaining({ from: "noreply@x.io", to: "dest@x.io" }));
    expect(t.close).toHaveBeenCalledTimes(1);
  });

  it("n'envoie pas d'authentification sans utilisateur", async () => {
    mockTransport();
    await new NodemailerSmtpTesterAdapter().sendTest({ ...config, user: "" }, "d@x.io");
    expect((nodemailer.createTransport as jest.Mock).mock.calls[0][0].auth).toBeUndefined();
  });

  it("ferme le transport et propage l'erreur si la verification echoue (sans envoyer)", async () => {
    const t = mockTransport();
    t.verify.mockRejectedValue(new Error("ECONNREFUSED"));
    await expect(new NodemailerSmtpTesterAdapter().sendTest(config, "d@x.io")).rejects.toThrow("ECONNREFUSED");
    expect(t.sendMail).not.toHaveBeenCalled();
    expect(t.close).toHaveBeenCalledTimes(1);
  });

  it("ferme le transport si l'envoi echoue", async () => {
    const t = mockTransport();
    t.sendMail.mockRejectedValue(new Error("550 rejected"));
    await expect(new NodemailerSmtpTesterAdapter().sendTest(config, "d@x.io")).rejects.toThrow("550 rejected");
    expect(t.close).toHaveBeenCalledTimes(1);
  });
});
