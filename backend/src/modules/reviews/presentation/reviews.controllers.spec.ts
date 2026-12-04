import { PERMISSIONS_KEY } from "@shared/decorators";
import { TenantNotResolvedError } from "@shared/errors";

import { ReviewsFacade } from "../reviews.facade";

import { BusinessReviewsController } from "./business-reviews.controller";
import { PublicReviewsController } from "./public-reviews.controller";

const perms = (ctrl: { prototype: object }, method: string) =>
  Reflect.getMetadata(PERMISSIONS_KEY, (ctrl.prototype as Record<string, object>)[method]!);
const user = { userId: "u1" } as never;

describe("PublicReviewsController", () => {
  const list = { execute: jest.fn() };
  const upsert = { execute: jest.fn() };
  const mine = { execute: jest.fn() };
  const del = { execute: jest.fn() };
  const c = new PublicReviewsController(list as never, upsert as never, mine as never, del as never);
  beforeEach(() => jest.resetAllMocks());

  it("liste : tenant requis, pagination convertie", async () => {
    expect(() => c.list(undefined as never, "c1")).toThrow(TenantNotResolvedError);
    await c.list("t1", "c1", "2", "5");
    expect(list.execute).toHaveBeenCalledWith("t1", "c1", 2, 5);
    await c.list("t1", "c1");
    expect(list.execute).toHaveBeenLastCalledWith("t1", "c1", undefined, undefined);
  });

  it("me : GET/PUT/DELETE délèguent avec l'utilisateur courant", async () => {
    await c.mine(user, "t1", "c1");
    expect(mine.execute).toHaveBeenCalledWith("t1", "c1", "u1");
    await c.upsert(user, "t1", "c1", { rating: 4, comment: "x" });
    expect(upsert.execute).toHaveBeenCalledWith({
      tenantId: "t1",
      courseId: "c1",
      userId: "u1",
      rating: 4,
      comment: "x",
    });
    await c.remove(user, "t1", "c1");
    expect(del.execute).toHaveBeenCalledWith("t1", "c1", "u1");
  });

  it("permissions apprenant sur les routes d'écriture/lecture perso", () => {
    for (const m of ["mine", "upsert", "remove"]) {
      expect(perms(PublicReviewsController, m)).toEqual(["learner.take-lesson"]);
    }
  });
});

describe("BusinessReviewsController", () => {
  const moderate = { list: jest.fn(), remove: jest.fn() };
  const c = new BusinessReviewsController(moderate as never);
  beforeEach(() => jest.resetAllMocks());

  it("liste et supprime avec le tenant", async () => {
    await c.list("t1", "c1", "3", "20");
    expect(moderate.list).toHaveBeenCalledWith("t1", "c1", 3, 20);
    await c.list("t1", "c1");
    expect(moderate.list).toHaveBeenLastCalledWith("t1", "c1", undefined, undefined);
    await c.remove("t1", user, "c1", "r1");
    expect(moderate.remove).toHaveBeenCalledWith({ tenantId: "t1", courseId: "c1", reviewId: "r1", actorId: "u1" });
  });

  it("exige courses.manage", () => {
    expect(perms(BusinessReviewsController, "list")).toEqual(["courses.manage"]);
    expect(perms(BusinessReviewsController, "remove")).toEqual(["courses.manage"]);
  });
});

describe("ReviewsFacade", () => {
  it("délègue getSummaries", async () => {
    const map = new Map([["c1", { average: 4.5, count: 2 }]]);
    const uc = { execute: jest.fn().mockResolvedValue(map) };
    expect(await new ReviewsFacade(uc as never).getSummaries(["c1"])).toBe(map);
  });
});
