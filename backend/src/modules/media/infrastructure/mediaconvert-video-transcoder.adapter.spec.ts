const send = jest.fn();

jest.mock("@aws-sdk/client-mediaconvert", () => {
  const cmd = () =>
    class {
      constructor(public readonly input: unknown) {}
    };
  return {
    MediaConvertClient: jest.fn().mockImplementation(() => ({ send })),
    CreateJobCommand: cmd(),
    GetJobCommand: cmd(),
  };
});

import { MediaConvertVideoTranscoderAdapter } from "./mediaconvert-video-transcoder.adapter";

const KEYS = ["S3_BUCKET", "MEDIACONVERT_QUEUE_ARN", "MEDIACONVERT_ROLE_ARN", "MEDIACONVERT_JOB_TEMPLATE"];

describe("MediaConvertVideoTranscoderAdapter", () => {
  const saved: Record<string, string | undefined> = {};
  beforeAll(() => KEYS.forEach((k) => (saved[k] = process.env[k])));
  afterAll(() => KEYS.forEach((k) => (saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]))));
  beforeEach(() => {
    jest.clearAllMocks();
    KEYS.forEach((k) => delete process.env[k]);
  });

  it("starts a job from the source key to the HLS output prefix", async () => {
    process.env.S3_BUCKET = "bkt";
    process.env.MEDIACONVERT_ROLE_ARN = "role";
    process.env.MEDIACONVERT_QUEUE_ARN = "queue";
    process.env.MEDIACONVERT_JOB_TEMPLATE = "tpl";
    send.mockResolvedValue({ Job: { Id: "job-1" } });
    const result = await new MediaConvertVideoTranscoderAdapter().startTranscoding({
      sourceStorageKey: "tenants/t1/a.mp4",
      outputPrefix: "tenants/t1/hls/a",
    } as never);
    expect(result).toEqual({ providerJobId: "job-1" });
    const input = send.mock.calls[0][0].input;
    expect(input.Role).toBe("role");
    expect(input.Queue).toBe("queue");
    expect(input.JobTemplate).toBe("tpl");
    expect(input.Settings.Inputs[0].FileInput).toBe("s3://bkt/tenants/t1/a.mp4");
    expect(input.Settings.OutputGroups[0].OutputGroupSettings.HlsGroupSettings.Destination).toBe(
      "s3://bkt/tenants/t1/hls/a/",
    );
  });

  it("throws when no job id is returned", async () => {
    send.mockResolvedValue({ Job: {} });
    await expect(
      new MediaConvertVideoTranscoderAdapter().startTranscoding({ sourceStorageKey: "a", outputPrefix: "b" } as never),
    ).rejects.toThrow(/identifiant de job/);
  });

  it.each([
    ["COMPLETE", "COMPLETE"],
    ["ERROR", "ERROR"],
    ["CANCELED", "ERROR"],
    ["PROGRESSING", "IN_PROGRESS"],
    [undefined, "IN_PROGRESS"],
  ])("maps provider status %s to %s", async (provider, expected) => {
    send.mockResolvedValue({ Job: { Status: provider, ErrorMessage: "msg" } });
    const result = await new MediaConvertVideoTranscoderAdapter().getJobStatus("job-1");
    expect(send.mock.calls[0][0].input).toEqual({ Id: "job-1" });
    expect(result).toEqual({ status: expected, errorMessage: "msg" });
  });
});
