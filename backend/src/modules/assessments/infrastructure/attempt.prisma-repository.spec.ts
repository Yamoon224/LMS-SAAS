import { Attempt } from "../domain/attempt.entity";

import { AttemptPrismaRepository } from "./attempt.prisma-repository";

const startedAt = new Date("2026-01-01T10:00:00Z");

const record = (overrides: Record<string, unknown> = {}) => ({
  id: "a1",
  enrollmentId: "en1",
  quizId: "qz1",
  examId: null,
  questionIds: ["q1", "q2"],
  status: "IN_PROGRESS",
  answers: null,
  scorePercent: null,
  startedAt,
  submittedAt: null,
  ...overrides,
});

describe("AttemptPrismaRepository", () => {
  const attempt = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  };
  const enrollment = { findUnique: jest.fn() };
  const repository = new AttemptPrismaRepository({ attempt, enrollment } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers le domaine, answers null devient []", async () => {
    attempt.findUnique.mockResolvedValue(record());
    const result = await repository.findById("a1");
    expect(attempt.findUnique).toHaveBeenCalledWith({ where: { id: "a1" } });
    expect(result).toBeInstanceOf(Attempt);
    expect(result?.toSnapshot()).toMatchObject({ id: "a1", enrollmentId: "en1", quizId: "qz1", questionIds: ["q1", "q2"], answers: [], startedAt });
  });

  it("findById conserve les réponses persistées", async () => {
    attempt.findUnique.mockResolvedValue(record({ answers: [{ questionId: "q1", optionIds: ["o1"] }] }));
    const result = await repository.findById("a1");
    expect(result?.toSnapshot().answers).toEqual([{ questionId: "q1", optionIds: ["o1"] }]);
  });

  it("findById renvoie null si introuvable", async () => {
    attempt.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("findEnrollmentOwnership sélectionne les champs de propriété", async () => {
    const expiresAt = new Date("2027-01-01");
    enrollment.findUnique.mockResolvedValue({ userId: "u1", courseId: "c1", status: "ACTIVE", expiresAt, extra: 1 });
    const result = await repository.findEnrollmentOwnership("en1");
    expect(enrollment.findUnique).toHaveBeenCalledWith({
      where: { id: "en1" },
      select: { userId: true, courseId: true, status: true, expiresAt: true },
    });
    expect(result).toEqual({ userId: "u1", courseId: "c1", status: "ACTIVE", expiresAt });
  });

  it("findEnrollmentOwnership renvoie null si introuvable", async () => {
    enrollment.findUnique.mockResolvedValue(null);
    await expect(repository.findEnrollmentOwnership("zz")).resolves.toBeNull();
  });

  it("listForExam trie par date desc et aplatit l'utilisateur", async () => {
    attempt.findMany.mockResolvedValue([
      { id: "a1", enrollmentId: "en1", status: "PASSED", scorePercent: 80, startedAt, submittedAt: startedAt, enrollment: { userId: "u1" } },
    ]);
    const result = await repository.listForExam("ex1");
    expect(attempt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { examId: "ex1" }, orderBy: { startedAt: "desc" } }),
    );
    expect(result).toEqual([
      { id: "a1", enrollmentId: "en1", userId: "u1", status: "PASSED", scorePercent: 80, startedAt, submittedAt: startedAt },
    ]);
  });

  it("create démarre une tentative IN_PROGRESS", async () => {
    attempt.create.mockResolvedValue(record({ quizId: null, examId: "ex1" }));
    const result = await repository.create({ enrollmentId: "en1", quizId: null, examId: "ex1", questionIds: ["q1", "q2"] } as never);
    expect(attempt.create).toHaveBeenCalledWith({
      data: { enrollmentId: "en1", quizId: null, examId: "ex1", questionIds: ["q1", "q2"], status: "IN_PROGRESS" },
    });
    expect(result.examId).toBe("ex1");
  });

  it("save persiste le snapshot de la tentative", async () => {
    const submittedAt = new Date("2026-01-01T11:00:00Z");
    const domain = Attempt.fromPersistence({
      id: "a1", enrollmentId: "en1", quizId: "qz1", examId: null, questionIds: ["q1"], status: "PASSED" as never,
      answers: [{ questionId: "q1", optionIds: ["o1"] }] as never, scorePercent: 90, startedAt, submittedAt,
    });
    await repository.save(domain);
    expect(attempt.update).toHaveBeenCalledWith({
      where: { id: "a1" },
      data: { status: "PASSED", answers: [{ questionId: "q1", optionIds: ["o1"] }], scorePercent: 90, submittedAt },
    });
  });

  it("countForQuiz / countForExam excluent les tentatives en cours", async () => {
    attempt.count.mockResolvedValue(3);
    await expect(repository.countForQuiz("en1", "qz1")).resolves.toBe(3);
    expect(attempt.count).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", quizId: "qz1", status: { not: "IN_PROGRESS" } } });
    await expect(repository.countForExam("en1", "ex1")).resolves.toBe(3);
    expect(attempt.count).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", examId: "ex1", status: { not: "IN_PROGRESS" } } });
  });

  it("findLatestForQuiz / findLatestForExam prennent la plus récente", async () => {
    attempt.findFirst.mockResolvedValue(record());
    expect((await repository.findLatestForQuiz("en1", "qz1"))?.id).toBe("a1");
    expect(attempt.findFirst).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", quizId: "qz1" }, orderBy: { startedAt: "desc" } });
    expect((await repository.findLatestForExam("en1", "ex1"))?.id).toBe("a1");
    expect(attempt.findFirst).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", examId: "ex1" }, orderBy: { startedAt: "desc" } });
  });

  it("findLatest* renvoie null sans tentative", async () => {
    attempt.findFirst.mockResolvedValue(null);
    await expect(repository.findLatestForQuiz("en1", "qz1")).resolves.toBeNull();
    await expect(repository.findLatestForExam("en1", "ex1")).resolves.toBeNull();
  });

  it("listSubmittedForQuiz / listSubmittedForExam ne gardent que PASSED et FAILED", async () => {
    attempt.findMany.mockResolvedValue([record({ status: "PASSED" })]);
    expect(await repository.listSubmittedForQuiz("en1", "qz1")).toHaveLength(1);
    expect(attempt.findMany).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", quizId: "qz1", status: { in: ["PASSED", "FAILED"] } } });
    expect(await repository.listSubmittedForExam("en1", "ex1")).toHaveLength(1);
    expect(attempt.findMany).toHaveBeenLastCalledWith({ where: { enrollmentId: "en1", examId: "ex1", status: { in: ["PASSED", "FAILED"] } } });
  });

  it("countSubmittedForEnrollment inclut SUBMITTED", async () => {
    attempt.count.mockResolvedValue(5);
    await expect(repository.countSubmittedForEnrollment("en1")).resolves.toBe(5);
    expect(attempt.count).toHaveBeenCalledWith({ where: { enrollmentId: "en1", status: { in: ["SUBMITTED", "PASSED", "FAILED"] } } });
  });

  it("listInProgressStartedBefore filtre sur le statut et la date limite", async () => {
    const cutoff = new Date("2026-01-01T09:00:00Z");
    attempt.findMany.mockResolvedValue([record()]);
    const result = await repository.listInProgressStartedBefore(cutoff);
    expect(attempt.findMany).toHaveBeenCalledWith({ where: { status: "IN_PROGRESS", startedAt: { lt: cutoff } } });
    expect(result).toHaveLength(1);
  });
});
