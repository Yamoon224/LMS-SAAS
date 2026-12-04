import { WishlistFacade } from "./wishlist.facade";

describe("WishlistFacade", () => {
  it("listCourseIds renvoie les ids de l'utilisateur", async () => {
    const repo = { listByUser: jest.fn().mockResolvedValue([{ courseId: "c1" }, { courseId: "c2" }]) };
    const facade = new WishlistFacade(repo as never);
    await expect(facade.listCourseIds("u1")).resolves.toEqual(["c1", "c2"]);
    expect(repo.listByUser).toHaveBeenCalledWith("u1");
  });
});
