import { CourseLocalePrismaRepository } from "./course-locale.prisma-repository";

describe("CourseLocalePrismaRepository", () => {
  const courseLocale = { upsert: jest.fn(), findMany: jest.fn(), updateMany: jest.fn() };
  const repository = new CourseLocalePrismaRepository({ courseLocale } as never);

  beforeEach(() => jest.resetAllMocks());

  it("upsert crée et remet en DRAFT lors d'une retraduction", async () => {
    await repository.upsert({ courseId: "c1", locale: "en", title: "T", subtitle: "s", description: "d", origin: "AI" } as never);
    const fields = { title: "T", subtitle: "s", description: "d", origin: "AI", status: "DRAFT" };
    expect(courseLocale.upsert).toHaveBeenCalledWith({
      where: { courseId_locale: { courseId: "c1", locale: "en" } },
      create: { courseId: "c1", locale: "en", ...fields },
      update: fields,
    });
  });

  it("listByCourse trie par locale", async () => {
    courseLocale.findMany.mockResolvedValue([{ locale: "en", status: "DRAFT", origin: "AI" }]);
    await expect(repository.listByCourse("c1")).resolves.toEqual([{ locale: "en", status: "DRAFT", origin: "AI" }]);
    expect(courseLocale.findMany).toHaveBeenCalledWith({
      where: { courseId: "c1" },
      select: { locale: true, status: true, origin: true },
      orderBy: { locale: "asc" },
    });
  });

  it("listPublishedLocalesByCourses renvoie une Map vide sans requête si aucun cours", async () => {
    const result = await repository.listPublishedLocalesByCourses([]);
    expect(result.size).toBe(0);
    expect(courseLocale.findMany).not.toHaveBeenCalled();
  });

  it("listPublishedLocalesByCourses groupe les locales publiées par cours", async () => {
    courseLocale.findMany.mockResolvedValue([
      { courseId: "c1", locale: "en" },
      { courseId: "c1", locale: "es" },
      { courseId: "c2", locale: "en" },
    ]);
    const result = await repository.listPublishedLocalesByCourses(["c1", "c2"]);
    expect(courseLocale.findMany).toHaveBeenCalledWith({
      where: { courseId: { in: ["c1", "c2"] }, status: "PUBLISHED" },
      select: { courseId: true, locale: true },
      orderBy: { locale: "asc" },
    });
    expect(result.get("c1")).toEqual(["en", "es"]);
    expect(result.get("c2")).toEqual(["en"]);
  });

  it("setStatus renvoie true si une ligne a été modifiée, false sinon", async () => {
    courseLocale.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    await expect(repository.setStatus("c1", "en", "PUBLISHED")).resolves.toBe(true);
    expect(courseLocale.updateMany).toHaveBeenCalledWith({ where: { courseId: "c1", locale: "en" }, data: { status: "PUBLISHED" } });
    await expect(repository.setStatus("c1", "xx", "DRAFT")).resolves.toBe(false);
  });
});
