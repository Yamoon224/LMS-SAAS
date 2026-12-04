import { NotFoundDomainError } from "@shared/errors";

import { GetPublicInstructorUseCase } from "./get-public-instructor.use-case";

const course = (id: string, instructorIds: string[]) => ({
  id,
  title: `Cours ${id}`,
  subtitle: null,
  price: 0,
  compareAtPrice: null,
  currency: "XOF",
  type: "CERTIFYING",
  category: null,
  level: null,
  estimatedDurationMinutes: null,
  coverImageUrl: null,
  sourceLocale: "fr",
  publishedAt: new Date("2026-01-01"),
  instructorIds,
});

const u1 = { id: "u1", tenantId: "t1", fullName: "Awa Koné", email: "awa@x.tld", phone: "+22500", bio: "Formatrice.", avatarUrl: "https://x/a.png" };
const u2 = { id: "u2", tenantId: "t1", fullName: "Ben", email: "ben@x.tld", bio: null, avatarUrl: null };

function build(users: Array<Record<string, unknown>>, withReviews = true) {
  return new GetPublicInstructorUseCase(
    {
      listPublished: jest.fn().mockResolvedValue([course("a", ["u1"]), course("b", ["u1", "u2"]), course("c", ["u2"])]),
      listPublishedLocalesByCourses: jest.fn().mockResolvedValue(new Map([["a", ["en", "de"]]])),
    } as never,
    { filterEnabled: jest.fn().mockResolvedValue(["en"]) } as never,
    { countStudentsByCourses: jest.fn().mockResolvedValue(new Map([["a", 10], ["c", 99]])) } as never,
    {
      getSummaries: jest
        .fn()
        .mockResolvedValue(withReviews ? new Map([["a", { average: 5, count: 1 }], ["b", { average: 4, count: 3 }]]) : new Map()),
    } as never,
    { findManyByIds: jest.fn().mockImplementation(async (ids: string[]) => users.filter((user) => ids.includes(user.id as string))) } as never,
  );
}

describe("GetPublicInstructorUseCase", () => {
  it("agrège statistiques (note pondérée), cartes de ses formations publiées, sans e-mail ni téléphone", async () => {
    const result = await build([u1, u2]).execute("u1", "t1", new Date("2026-06-01"));
    expect(result).toMatchObject({
      id: "u1",
      name: "Awa Koné",
      bio: "Formatrice.",
      avatarUrl: "https://x/a.png",
      courseCount: 2,
      studentCount: 10,
      ratingAverage: 4.3,
      ratingCount: 4,
    });
    expect(result.courses.map((c) => c.id)).toEqual(["a", "b"]);
    expect(result.courses[0]).toMatchObject({ languages: ["fr", "en"], studentCount: 10, ratingAverage: 5 });
    expect(result.courses[1]?.instructors).toEqual([
      { id: "u1", name: "Awa Koné" },
      { id: "u2", name: "Ben" },
    ]);
    const json = JSON.stringify(result);
    expect(json).not.toContain("awa@x.tld");
    expect(json).not.toContain("+22500");
  });

  it("note nulle sans aucun avis", async () => {
    const result = await build([u1, u2], false).execute("u1", "t1");
    expect(result).toMatchObject({ ratingAverage: null, ratingCount: 0 });
  });

  it("404 si aucune formation publiée (inconnu ou brouillons seulement)", async () => {
    await expect(build([u1, u2]).execute("inconnu", "t1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("404 si l'utilisateur est d'un autre tenant", async () => {
    await expect(build([{ ...u1, tenantId: "autre" }, u2]).execute("u1", "t1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
