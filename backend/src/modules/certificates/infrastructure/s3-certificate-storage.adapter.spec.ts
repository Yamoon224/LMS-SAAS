const send = jest.fn();
const s3Signed = jest.fn();
const cfSigned = jest.fn();

jest.mock("@aws-sdk/client-s3", () => {
  const cmd = () =>
    class {
      constructor(public readonly input: unknown) {}
    };
  return {
    S3Client: jest.fn().mockImplementation(() => ({ send })),
    PutObjectCommand: cmd(),
    GetObjectCommand: cmd(),
  };
});
jest.mock("@aws-sdk/s3-request-presigner", () => ({ getSignedUrl: (...a: unknown[]) => s3Signed(...a) }));
jest.mock("@aws-sdk/cloudfront-signer", () => ({ getSignedUrl: (...a: unknown[]) => cfSigned(...a) }));

import { S3CertificateStorageAdapter } from "./s3-certificate-storage.adapter";

const KEYS = ["S3_BUCKET", "CLOUDFRONT_DOMAIN", "CLOUDFRONT_KEY_PAIR_ID", "CLOUDFRONT_PRIVATE_KEY"];

describe("S3CertificateStorageAdapter", () => {
  const saved: Record<string, string | undefined> = {};
  beforeAll(() => KEYS.forEach((k) => (saved[k] = process.env[k])));
  afterAll(() => KEYS.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))));
  beforeEach(() => {
    jest.clearAllMocks();
    KEYS.forEach((k) => delete process.env[k]);
  });

  it("uploads the PDF under a tenant-scoped key as application/pdf", async () => {
    send.mockResolvedValue({});
    const pdf = Buffer.from("%PDF-1.4");
    const key = await new S3CertificateStorageAdapter().uploadPdf("t1", "CERT-1", pdf);
    expect(key).toBe("tenants/t1/certificates/CERT-1.pdf");
    expect(send.mock.calls[0][0].input).toEqual({
      Bucket: "saas-lms-dev",
      Key: key,
      Body: pdf,
      ContentType: "application/pdf",
    });
  });

  it("propagates upload errors", async () => {
    send.mockRejectedValue(new Error("denied"));
    await expect(new S3CertificateStorageAdapter().uploadPdf("t", "n", Buffer.alloc(1))).rejects.toThrow("denied");
  });

  it("uses a presigned S3 url without CloudFront", async () => {
    process.env.S3_BUCKET = "b";
    s3Signed.mockResolvedValue("https://s3");
    await expect(new S3CertificateStorageAdapter().createSignedDownloadUrl("k", 30)).resolves.toBe("https://s3");
    expect(s3Signed.mock.calls[0][1].input).toEqual({ Bucket: "b", Key: "k" });
    expect(s3Signed.mock.calls[0][2]).toEqual({ expiresIn: 30 });
  });

  it("uses a CloudFront signed url when configured", async () => {
    process.env.CLOUDFRONT_DOMAIN = "cdn";
    process.env.CLOUDFRONT_KEY_PAIR_ID = "KP";
    process.env.CLOUDFRONT_PRIVATE_KEY = "PK";
    cfSigned.mockReturnValue("https://cf");
    await expect(new S3CertificateStorageAdapter().createSignedDownloadUrl("k", 30)).resolves.toBe("https://cf");
    const arg = cfSigned.mock.calls[0][0];
    expect(arg).toMatchObject({ url: "https://cdn/k", keyPairId: "KP", privateKey: "PK" });
    expect(new Date(arg.dateLessThan).getTime()).toBeGreaterThan(Date.now());
    expect(s3Signed).not.toHaveBeenCalled();
  });
});
