import { Lesson } from "../domain/lesson.entity";

import { LessonPrismaRepository } from "./lesson.prisma-repository";

const lessonRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "l1",
  moduleId: "m1",
  title: "Leçon",
  order: 1,
  contentHtml: "<p>x</p>",
  resourceType: "TEXT",
  storageUrl: null,
  isMandatory: true,
  completionCriteria: { type: "VIEW" },
  downloadAllowed: false,
  ...overrides,
});

describe("LessonPrismaRepository", () => {
  const lesson = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), findFirst: jest.fn() };
  const prisma = { lesson, $transaction: jest.fn() };
  const repository = new LessonPrismaRepository(prisma as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers le domaine", async () => {
    lesson.findUnique.mockResolvedValue(lessonRecord());
    const result = await repository.findById("l1");
    expect(lesson.findUnique).toHaveBeenCalledWith({ where: { id: "l1" } });
    expect(result).toBeInstanceOf(Lesson);
    expect(result).toMatchObject({ id: "l1", moduleId: "m1", resourceType: "TEXT", isMandatory: true, completionCriteria: { type: "VIEW" } });
  });

  it("findById renvoie null si introuvable", async () => {
    lesson.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("listByModule trie par ordre croissant", async () => {
    lesson.findMany.mockResolvedValue([lessonRecord({ id: "a" }), lessonRecord({ id: "b" })]);
    const result = await repository.listByModule("m1");
    expect(lesson.findMany).toHaveBeenCalledWith({ where: { moduleId: "m1" }, orderBy: { order: "asc" } });
    expect(result.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("create persiste tous les champs", async () => {
    lesson.create.mockResolvedValue(lessonRecord());
    const data = {
      moduleId: "m1", title: "Leçon", contentHtml: "<p>x</p>", resourceType: "TEXT", storageUrl: null, isMandatory: true,
      completionCriteria: { type: "VIEW" }, downloadAllowed: false, order: 1,
    };
    const result = await repository.create(data as never);
    expect(lesson.create).toHaveBeenCalledWith({ data });
    expect(result.id).toBe("l1");
  });

  it("update ne modifie pas module ni ordre", async () => {
    await repository.update("l1", { title: "N", contentHtml: "c", storageUrl: "u", isMandatory: false, completionCriteria: { a: 1 }, downloadAllowed: true, moduleId: "evil", order: 9 } as never);
    expect(lesson.update).toHaveBeenCalledWith({
      where: { id: "l1" },
      data: { title: "N", contentHtml: "c", storageUrl: "u", isMandatory: false, completionCriteria: { a: 1 }, downloadAllowed: true },
    });
  });

  it("delete supprime par id", async () => {
    await repository.delete("l1");
    expect(lesson.delete).toHaveBeenCalledWith({ where: { id: "l1" } });
  });

  it("reorder met à jour l'ordre dans une transaction bornée au module", async () => {
    lesson.update.mockImplementation((args: unknown) => ({ op: args }));
    await repository.reorder("m1", ["b", "a"]);
    expect(prisma.$transaction).toHaveBeenCalledWith([
      { op: { where: { id: "b", moduleId: "m1" }, data: { order: 0 } } },
      { op: { where: { id: "a", moduleId: "m1" }, data: { order: 1 } } },
    ]);
  });

  it("nextOrder suit la dernière leçon, 0 sans leçon", async () => {
    lesson.findFirst.mockResolvedValueOnce({ order: 2 }).mockResolvedValueOnce(null);
    await expect(repository.nextOrder("m1")).resolves.toBe(3);
    expect(lesson.findFirst).toHaveBeenCalledWith({ where: { moduleId: "m1" }, orderBy: { order: "desc" } });
    await expect(repository.nextOrder("m1")).resolves.toBe(0);
  });
});
