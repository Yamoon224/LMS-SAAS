import { CourseModule } from "../domain/course-module.entity";

import { CourseModulePrismaRepository } from "./course-module.prisma-repository";

const moduleRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "m1",
  courseId: "c1",
  title: "Module",
  description: "d",
  order: 2,
  estimatedDurationMinutes: 15,
  ...overrides,
});

describe("CourseModulePrismaRepository", () => {
  const moduleDelegate = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), findFirst: jest.fn() };
  const prisma = { module: moduleDelegate, $transaction: jest.fn() };
  const repository = new CourseModulePrismaRepository(prisma as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers le domaine", async () => {
    moduleDelegate.findUnique.mockResolvedValue(moduleRecord());
    const result = await repository.findById("m1");
    expect(moduleDelegate.findUnique).toHaveBeenCalledWith({ where: { id: "m1" } });
    expect(result).toBeInstanceOf(CourseModule);
    expect(result).toMatchObject({ id: "m1", courseId: "c1", title: "Module", order: 2 });
  });

  it("findById renvoie null si introuvable", async () => {
    moduleDelegate.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("listByCourse trie par ordre croissant", async () => {
    moduleDelegate.findMany.mockResolvedValue([moduleRecord({ id: "a", order: 0 }), moduleRecord({ id: "b", order: 1 })]);
    const result = await repository.listByCourse("c1");
    expect(moduleDelegate.findMany).toHaveBeenCalledWith({ where: { courseId: "c1" }, orderBy: { order: "asc" } });
    expect(result.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("create persiste les champs et mappe le résultat", async () => {
    moduleDelegate.create.mockResolvedValue(moduleRecord());
    const result = await repository.create({ courseId: "c1", title: "Module", description: "d", estimatedDurationMinutes: 15, order: 2 } as never);
    expect(moduleDelegate.create).toHaveBeenCalledWith({
      data: { courseId: "c1", title: "Module", description: "d", estimatedDurationMinutes: 15, order: 2 },
    });
    expect(result.id).toBe("m1");
  });

  it("update ne modifie que les champs éditables", async () => {
    await repository.update("m1", { title: "N", description: "x", estimatedDurationMinutes: 5, courseId: "evil" } as never);
    expect(moduleDelegate.update).toHaveBeenCalledWith({
      where: { id: "m1" },
      data: { title: "N", description: "x", estimatedDurationMinutes: 5 },
    });
  });

  it("delete supprime par id", async () => {
    await repository.delete("m1");
    expect(moduleDelegate.delete).toHaveBeenCalledWith({ where: { id: "m1" } });
  });

  it("reorder met à jour l'ordre dans une transaction bornée au cours", async () => {
    moduleDelegate.update.mockImplementation((args: unknown) => ({ op: args }));
    await repository.reorder("c1", ["b", "a"]);
    expect(moduleDelegate.update).toHaveBeenNthCalledWith(1, { where: { id: "b", courseId: "c1" }, data: { order: 0 } });
    expect(moduleDelegate.update).toHaveBeenNthCalledWith(2, { where: { id: "a", courseId: "c1" }, data: { order: 1 } });
    expect(prisma.$transaction).toHaveBeenCalledWith([
      { op: { where: { id: "b", courseId: "c1" }, data: { order: 0 } } },
      { op: { where: { id: "a", courseId: "c1" }, data: { order: 1 } } },
    ]);
  });

  it("nextOrder suit le dernier module", async () => {
    moduleDelegate.findFirst.mockResolvedValue({ order: 4 });
    await expect(repository.nextOrder("c1")).resolves.toBe(5);
    expect(moduleDelegate.findFirst).toHaveBeenCalledWith({ where: { courseId: "c1" }, orderBy: { order: "desc" } });
  });

  it("nextOrder vaut 0 sans module", async () => {
    moduleDelegate.findFirst.mockResolvedValue(null);
    await expect(repository.nextOrder("c1")).resolves.toBe(0);
  });
});
