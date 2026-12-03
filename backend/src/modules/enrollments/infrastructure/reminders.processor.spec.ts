import {
  EXPIRE_ENROLLMENTS_JOB,
  INACTIVITY_REMINDERS_JOB,
  RemindersProcessor,
} from "./reminders.processor";

describe("RemindersProcessor", () => {
  const expire = { execute: jest.fn() };
  const remind = { execute: jest.fn() };
  const processor = new RemindersProcessor(expire as never, remind as never);
  beforeEach(() => jest.resetAllMocks());

  it("route le job de rappel d'inactivité", async () => {
    await processor.process({ name: INACTIVITY_REMINDERS_JOB, attemptsMade: 0 } as never);
    expect(remind.execute).toHaveBeenCalledTimes(1);
    expect(expire.execute).not.toHaveBeenCalled();
  });

  it("route le job d'expiration", async () => {
    await processor.process({ name: EXPIRE_ENROLLMENTS_JOB, attemptsMade: 2 } as never);
    expect(expire.execute).toHaveBeenCalledTimes(1);
    expect(remind.execute).not.toHaveBeenCalled();
  });

  it("rejette un job inconnu", async () => {
    await expect(processor.process({ name: "autre", attemptsMade: 0 } as never)).rejects.toThrow(
      /autre/,
    );
  });

  it("propage l'échec du cas d'usage (pour reprise BullMQ)", async () => {
    remind.execute.mockRejectedValue(new Error("boom"));
    await expect(
      processor.process({ name: INACTIVITY_REMINDERS_JOB, attemptsMade: 0 } as never),
    ).rejects.toThrow("boom");
  });
});
