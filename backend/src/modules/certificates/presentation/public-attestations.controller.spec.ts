import { PERMISSIONS_KEY } from "@shared/decorators";

import { PublicAttestationsController } from "./public-attestations.controller";

const perms = (m: keyof PublicAttestationsController): unknown =>
  Reflect.getMetadata(PERMISSIONS_KEY, PublicAttestationsController.prototype[m]);

describe("PublicAttestationsController", () => {
  const list = { listForLearner: jest.fn() };
  const download = { executeForLearner: jest.fn() };
  let controller: PublicAttestationsController;
  const user = { userId: "u1" } as never;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new PublicAttestationsController(list as never, download as never);
  });

  it("restricts routes to learners", () => {
    expect(perms("mine")).toEqual(["learner.view-own-enrollments"]);
    expect(perms("downloadUrl")).toEqual(["learner.view-own-enrollments"]);
  });

  it("lists own attestations", async () => {
    const d = new Date();
    list.listForLearner.mockResolvedValue([
      {
        id: "a",
        number: "ATT-1",
        status: "ISSUED",
        courseTitleSnapshot: "C",
        progressPercent: 100,
        durationMinutes: 30,
        startedAt: d,
        endedAt: d,
        issuedAt: d,
        learnerNameSnapshot: "hidden",
      },
    ]);
    const result = await controller.mine(user, "t1");
    expect(list.listForLearner).toHaveBeenCalledWith("u1", "t1");
    expect(result).toEqual([
      {
        id: "a",
        number: "ATT-1",
        status: "ISSUED",
        courseTitle: "C",
        progressPercent: 100,
        durationMinutes: 30,
        startedAt: d,
        endedAt: d,
        issuedAt: d,
      },
    ]);
  });

  it("downloads own attestation scoped by user and tenant", async () => {
    download.executeForLearner.mockResolvedValue("u");
    await expect(controller.downloadUrl(user, "t1", "a1")).resolves.toEqual({ url: "u" });
    expect(download.executeForLearner).toHaveBeenCalledWith("a1", "u1", "t1");
  });
});
