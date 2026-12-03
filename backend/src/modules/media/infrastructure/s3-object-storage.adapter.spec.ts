const send = jest.fn();
const s3Signed = jest.fn();
const cfSigned = jest.fn();

jest.mock("@aws-sdk/client-s3", () => {
  class NoSuchKey extends Error {}
  const cmd = (name: string) =>
    class {
      constructor(public readonly input: unknown) {
        (this as { name2?: string }).name2 = name;
      }
    };
  return {
    NoSuchKey,
    S3Client: jest.fn().mockImplementation(() => ({ send })),
    PutObjectCommand: cmd("Put"),
    GetObjectCommand: cmd("Get"),
    DeleteObjectCommand: cmd("Delete"),
  };
});
jest.mock("@aws-sdk/s3-request-presigner", () => ({ getSignedUrl: (...a: unknown[]) => s3Signed(...a) }));
jest.mock("@aws-sdk/cloudfront-signer", () => ({ getSignedUrl: (...a: unknown[]) => cfSigned(...a) }));
jest.mock("nanoid", () => ({ nanoid: () => "RANDOMID" }));

import { NoSuchKey, S3Client } from "@aws-sdk/client-s3";

import { StorageObjectNotFoundError } from "../domain/object-storage.port";
import { S3ObjectStorageAdapter } from "./s3-object-storage.adapter";

const ENV_KEYS = [
  "S3_BUCKET",
  "CLOUDFRONT_DOMAIN",
  "CLOUDFRONT_KEY_PAIR_ID",
  "CLOUDFRONT_PRIVATE_KEY",
  "S3_REGION",
  "S3_ENDPOINT",
  "S3_FORCE_PATH_STYLE",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
];

describe("S3ObjectStorageAdapter", () => {
  const saved: Record<string, string | undefined> = {};
  beforeAll(() => ENV_KEYS.forEach((k) => (saved[k] = process.env[k])));
  afterAll(() => ENV_KEYS.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))));
  beforeEach(() => {
    jest.clearAllMocks();
    ENV_KEYS.forEach((k) => delete process.env[k]);
  });

  it("builds the client with defaults", () => {
    new S3ObjectStorageAdapter();
    expect(S3Client).toHaveBeenCalledWith({
      region: "eu-west-3",
      endpoint: undefined,
      forcePathStyle: false,
      credentials: { accessKeyId: "", secretAccessKey: "" },
    });
  });

  it("honours custom endpoint/path style", () => {
    process.env.S3_ENDPOINT = "http://minio:9000";
    process.env.S3_FORCE_PATH_STYLE = "true";
    process.env.S3_REGION = "us-east-1";
    new S3ObjectStorageAdapter();
    expect(S3Client).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: "http://minio:9000", forcePathStyle: true, region: "us-east-1" }),
    );
  });

  it("creates a presigned upload with a tenant-scoped sanitized key", async () => {
    s3Signed.mockResolvedValue("https://signed-put");
    const adapter = new S3ObjectStorageAdapter();
    const before = Date.now();
    const result = await adapter.createPresignedUpload({
      tenantId: "t1",
      filename: "../my file(1).mp4",
      mimeType: "video/mp4",
    } as never);
    expect(result.storageKey).toBe("tenants/t1/RANDOMID-.._my_file_1_.mp4");
    expect(result.uploadUrl).toBe("https://signed-put");
    expect(result.requiredHeaders).toEqual({ "Content-Type": "video/mp4" });
    expect(result.expiresAt.getTime()).toBeGreaterThanOrEqual(before + 15 * 60 * 1000);
    const [, command, options] = s3Signed.mock.calls[0];
    expect(command.input).toEqual({ Bucket: "saas-lms-dev", Key: result.storageKey, ContentType: "video/mp4" });
    expect(options).toEqual({ expiresIn: 900 });
  });

  it("deletes an object", async () => {
    send.mockResolvedValue({});
    await new S3ObjectStorageAdapter().deleteObject("k");
    expect(send.mock.calls[0][0].input).toEqual({ Bucket: "saas-lms-dev", Key: "k" });
  });

  it("opens an object body", async () => {
    const body = (async function* () {
      yield new Uint8Array([1]);
    })();
    send.mockResolvedValue({ Body: body });
    await expect(new S3ObjectStorageAdapter().openObject("k")).resolves.toBe(body);
  });

  it("maps a missing body, NoSuchKey instance and NoSuchKey by name to StorageObjectNotFoundError", async () => {
    const adapter = new S3ObjectStorageAdapter();
    send.mockResolvedValueOnce({});
    await expect(adapter.openObject("k")).rejects.toBeInstanceOf(StorageObjectNotFoundError);
    send.mockRejectedValueOnce(new NoSuchKey({ message: "x", $metadata: {} }));
    await expect(adapter.openObject("k")).rejects.toBeInstanceOf(StorageObjectNotFoundError);
    send.mockRejectedValueOnce(Object.assign(new Error("x"), { name: "NoSuchKey" }));
    await expect(adapter.openObject("k")).rejects.toBeInstanceOf(StorageObjectNotFoundError);
  });

  it("rethrows other storage errors", async () => {
    send.mockRejectedValue(new Error("AccessDenied"));
    await expect(new S3ObjectStorageAdapter().openObject("k")).rejects.toThrow("AccessDenied");
  });

  it("signs playback urls with S3 when CloudFront is not configured", async () => {
    s3Signed.mockResolvedValue("https://s3-signed");
    const result = await new S3ObjectStorageAdapter().createSignedPlaybackUrl("p/x.m3u8", 60);
    expect(result.url).toBe("https://s3-signed");
    expect(s3Signed.mock.calls[0][2]).toEqual({ expiresIn: 60 });
    expect(cfSigned).not.toHaveBeenCalled();
  });

  it("signs playback urls with CloudFront when fully configured", async () => {
    process.env.CLOUDFRONT_DOMAIN = "cdn.test";
    process.env.CLOUDFRONT_KEY_PAIR_ID = "KP";
    process.env.CLOUDFRONT_PRIVATE_KEY = "PRIV";
    cfSigned.mockReturnValue("https://cf-signed");
    const result = await new S3ObjectStorageAdapter().createSignedPlaybackUrl("p/x.m3u8", 60);
    expect(result.url).toBe("https://cf-signed");
    expect(cfSigned).toHaveBeenCalledWith(
      expect.objectContaining({ url: "https://cdn.test/p/x.m3u8", keyPairId: "KP", privateKey: "PRIV" }),
    );
    expect(s3Signed).not.toHaveBeenCalled();
  });

  it("falls back to S3 when CloudFront config is partial", async () => {
    process.env.CLOUDFRONT_DOMAIN = "cdn.test";
    s3Signed.mockResolvedValue("https://s3-signed");
    await new S3ObjectStorageAdapter().createSignedPlaybackUrl("k", 10);
    expect(cfSigned).not.toHaveBeenCalled();
    expect(s3Signed).toHaveBeenCalled();
  });
});
