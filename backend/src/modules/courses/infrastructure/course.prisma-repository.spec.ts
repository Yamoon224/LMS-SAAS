import { Course } from "../domain/course.entity";

import { CoursePrismaRepository } from "./course.prisma-repository";

const courseRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "c1",
  tenantId: "t1",
  title: "Titre",
  subtitle: "Sous-titre",
  description: "Desc",
  type: "SELF_PACED",
  status: "DRAFT",
  progressionMode: "FREE",
  sourceLocale: "fr",
  price: 100,
  compareAtPrice: null,
  currency: "XOF",
  accessDurationDays: null,
  category: "cat",
  level: "BEGINNER",
  estimatedDurationMinutes: 30,
  coverImageUrl: null,
  publishedAt: null,
  certificateTemplateId: null,
  instructors: [{ userId: "u1" }, { userId: "u2" }],
  ...overrides,
});

const include = { instructors: { select: { userId: true } } };

describe("CoursePrismaRepository", () => {
  const course = { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn() };
  const tx = {
    course: { update: jest.fn() },
    courseInstructor: { deleteMany: jest.fn(), createMany: jest.fn() },
  };
  const prisma = {
    course,
    $transaction: jest.fn(async (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)),
  };
  const repository = new CoursePrismaRepository(prisma as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation(async (callback: (client: typeof tx) => Promise<unknown>) => callback(tx));
  });

  it("findById mappe vers le domaine avec les formateurs", async () => {
    course.findUnique.mockResolvedValue(courseRecord());
    const result = await repository.findById("c1");
    expect(course.findUnique).toHaveBeenCalledWith({ where: { id: "c1" }, include });
    expect(result).toBeInstanceOf(Course);
    expect(result).toMatchObject({ id: "c1", tenantId: "t1", price: 100, currency: "XOF", sourceLocale: "fr" });
    expect(result?.instructorIds).toEqual(["u1", "u2"]);
  });

  it("findById renvoie null si introuvable", async () => {
    course.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("findByIdInTenant filtre par tenantId", async () => {
    course.findFirst.mockResolvedValue(courseRecord());
    expect((await repository.findByIdInTenant("c1", "t1"))?.id).toBe("c1");
    expect(course.findFirst).toHaveBeenCalledWith({ where: { id: "c1", tenantId: "t1" }, include });
  });

  it("findByIdInTenant renvoie null pour un autre tenant", async () => {
    course.findFirst.mockResolvedValue(null);
    await expect(repository.findByIdInTenant("c1", "t2")).resolves.toBeNull();
  });

  it("findManyByIdsInTenant renvoie [] sans requête si aucun id", async () => {
    await expect(repository.findManyByIdsInTenant([], "t1")).resolves.toEqual([]);
    expect(course.findMany).not.toHaveBeenCalled();
  });

  it("findManyByIdsInTenant dédoublonne les ids et filtre par tenant", async () => {
    course.findMany.mockResolvedValue([courseRecord(), courseRecord({ id: "c2" })]);
    const result = await repository.findManyByIdsInTenant(["c1", "c2", "c1"], "t1");
    expect(course.findMany).toHaveBeenCalledWith({ where: { id: { in: ["c1", "c2"] }, tenantId: "t1" }, include });
    expect(result.map((item) => item.id)).toEqual(["c1", "c2"]);
  });

  it("list filtre par tenant, statut et catégorie, tri par création desc", async () => {
    course.findMany.mockResolvedValue([courseRecord()]);
    const result = await repository.list({ tenantId: "t1", status: "PUBLISHED", category: "cat" } as never);
    expect(course.findMany).toHaveBeenCalledWith({
      where: { tenantId: "t1", status: "PUBLISHED", category: "cat" },
      include,
      orderBy: { createdAt: "desc" },
    });
    expect(result).toHaveLength(1);
  });

  it("create insère en DRAFT avec les formateurs", async () => {
    course.create.mockResolvedValue(courseRecord());
    const data = {
      tenantId: "t1", title: "T", subtitle: "s", description: "d", type: "SELF_PACED", progressionMode: "FREE", sourceLocale: "fr",
      price: 100, compareAtPrice: null, currency: "XOF", accessDurationDays: null, category: "c", level: "BEGINNER",
      estimatedDurationMinutes: 30, coverImageUrl: null, instructorIds: ["u1", "u2"],
    };
    const result = await repository.create(data as never);
    const arg = course.create.mock.calls[0][0];
    expect(arg.data).toMatchObject({ tenantId: "t1", title: "T", status: "DRAFT", price: 100, currency: "XOF" });
    expect(arg.data.instructors).toEqual({ create: [{ userId: "u1" }, { userId: "u2" }] });
    expect(arg.data).toMatchObject({ learningObjectives: [], requirements: [] });
    expect(arg.include).toEqual(include);
    expect(result.id).toBe("c1");
  });

  it("update remplace les formateurs dans une transaction", async () => {
    await repository.update("c1", { title: "N", price: 5, instructorIds: ["u3"], learningObjectives: ["A"] } as never);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.course.update).toHaveBeenCalledWith({ where: { id: "c1" }, data: expect.objectContaining({ title: "N", price: 5, learningObjectives: ["A"] }) });
    expect(tx.courseInstructor.deleteMany).toHaveBeenCalledWith({ where: { courseId: "c1" } });
    expect(tx.courseInstructor.createMany).toHaveBeenCalledWith({ data: [{ courseId: "c1", userId: "u3" }] });
  });

  it("update ne touche pas aux formateurs si instructorIds est absent", async () => {
    await repository.update("c1", { title: "N" } as never);
    expect(tx.course.update).toHaveBeenCalled();
    expect(tx.courseInstructor.deleteMany).not.toHaveBeenCalled();
    expect(tx.courseInstructor.createMany).not.toHaveBeenCalled();
  });

  it("update ne persiste ni le tenant ni le statut", async () => {
    await repository.update("c1", { title: "N", tenantId: "evil", status: "PUBLISHED" } as never);
    const data = tx.course.update.mock.calls[0][0].data;
    expect(data).not.toHaveProperty("tenantId");
    expect(data).not.toHaveProperty("status");
  });

  it("updateStatus PUBLISHED horodate publishedAt seulement", async () => {
    await repository.updateStatus("c1", "PUBLISHED" as never);
    const arg = course.update.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "c1" });
    expect(arg.data.status).toBe("PUBLISHED");
    expect(arg.data.publishedAt).toBeInstanceOf(Date);
    expect(arg.data.archivedAt).toBeUndefined();
  });

  it("updateStatus ARCHIVED horodate archivedAt seulement", async () => {
    await repository.updateStatus("c1", "ARCHIVED" as never);
    const data = course.update.mock.calls[0][0].data;
    expect(data.archivedAt).toBeInstanceOf(Date);
    expect(data.publishedAt).toBeUndefined();
  });

  it("updateStatus HIDDEN n'horodate rien", async () => {
    await repository.updateStatus("c1", "HIDDEN" as never);
    const data = course.update.mock.calls[0][0].data;
    expect(data).toEqual({ status: "HIDDEN", publishedAt: undefined, archivedAt: undefined });
  });

  it("countActiveByTenant exclut les archivées du tenant", async () => {
    course.count.mockResolvedValue(7);
    await expect(repository.countActiveByTenant("t1")).resolves.toBe(7);
    expect(course.count).toHaveBeenCalledWith({ where: { tenantId: "t1", status: { not: "ARCHIVED" } } });
  });
});
