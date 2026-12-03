import { LessonLocalePrismaRepository } from "./lesson-locale.prisma-repository";

describe("LessonLocalePrismaRepository", () => {
  const lessonLocale = { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), upsert: jest.fn(), groupBy: jest.fn(), updateMany: jest.fn() };
  const repository = new LessonLocalePrismaRepository({ lessonLocale } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findByLessonAndLocale renvoie la traduction ou null", async () => {
    lessonLocale.findUnique.mockResolvedValueOnce({ title: "T", contentHtml: "c" }).mockResolvedValueOnce(undefined);
    await expect(repository.findByLessonAndLocale("l1", "en")).resolves.toEqual({ title: "T", contentHtml: "c" });
    expect(lessonLocale.findUnique).toHaveBeenCalledWith({
      where: { lessonId_locale: { lessonId: "l1", locale: "en" } },
      select: { title: true, contentHtml: true },
    });
    await expect(repository.findByLessonAndLocale("l1", "xx")).resolves.toBeNull();
  });

  it("upsert remet en DRAFT lors d'une retraduction", async () => {
    await repository.upsert({ lessonId: "l1", locale: "en", title: "T", contentHtml: "c", origin: "AI" } as never);
    const fields = { title: "T", contentHtml: "c", origin: "AI", status: "DRAFT" };
    expect(lessonLocale.upsert).toHaveBeenCalledWith({
      where: { lessonId_locale: { lessonId: "l1", locale: "en" } },
      create: { lessonId: "l1", locale: "en", ...fields },
      update: fields,
    });
  });

  it("findPublished ne lit que les traductions publiées", async () => {
    lessonLocale.findFirst.mockResolvedValueOnce({ title: "T", contentHtml: null }).mockResolvedValueOnce(null);
    await expect(repository.findPublished("l1", "en")).resolves.toEqual({ title: "T", contentHtml: null });
    expect(lessonLocale.findFirst).toHaveBeenCalledWith({
      where: { lessonId: "l1", locale: "en", status: "PUBLISHED" },
      select: { title: true, contentHtml: true },
    });
    await expect(repository.findPublished("l1", "xx")).resolves.toBeNull();
  });

  it("listPublishedTitles filtre sur le cours via le module", async () => {
    lessonLocale.findMany.mockResolvedValue([{ lessonId: "l1", title: "T" }]);
    await expect(repository.listPublishedTitles("c1", "en")).resolves.toEqual([{ lessonId: "l1", title: "T" }]);
    expect(lessonLocale.findMany).toHaveBeenCalledWith({
      where: { locale: "en", status: "PUBLISHED", lesson: { module: { courseId: "c1" } } },
      select: { lessonId: true, title: true },
    });
  });

  it("summarizeByCourse compte par locale et statut", async () => {
    lessonLocale.groupBy.mockResolvedValue([{ locale: "en", status: "DRAFT", _count: { _all: 3 } }]);
    await expect(repository.summarizeByCourse("c1")).resolves.toEqual([{ locale: "en", status: "DRAFT", count: 3 }]);
    expect(lessonLocale.groupBy).toHaveBeenCalledWith({
      by: ["locale", "status"],
      where: { lesson: { module: { courseId: "c1" } } },
      _count: { _all: true },
    });
  });

  it("setStatusForCourse renvoie le nombre de lignes modifiées", async () => {
    lessonLocale.updateMany.mockResolvedValue({ count: 4 });
    await expect(repository.setStatusForCourse("c1", "en", "PUBLISHED")).resolves.toBe(4);
    expect(lessonLocale.updateMany).toHaveBeenCalledWith({
      where: { locale: "en", lesson: { module: { courseId: "c1" } } },
      data: { status: "PUBLISHED" },
    });
  });
});
