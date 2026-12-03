import { Exam } from "../domain/exam.entity";

import { ExamPrismaRepository } from "./exam.prisma-repository";

const examRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "ex1",
  courseId: "c1",
  passingScorePercent: 60,
  maxAttempts: 2,
  delayBetweenAttemptsMinutes: 10,
  timeLimitMinutes: 90,
  questionsPerModule: 3,
  allowReentry: true,
  weight: 2,
  questions: [
    {
      id: "q1", examId: "ex1", type: "SINGLE_CHOICE", statementHtml: "<p>?</p>", explanation: "e", points: 1, order: 0, moduleWeight: 1,
      options: [
        { id: "o2", label: "B", isCorrect: false, order: 1 },
        { id: "o1", label: "A", isCorrect: true, order: 0 },
      ],
    },
  ],
  ...overrides,
});

const include = { questions: { include: { options: true }, orderBy: { order: "asc" } } };

describe("ExamPrismaRepository", () => {
  const exam = { findUnique: jest.fn(), upsert: jest.fn() };
  const question = { findFirst: jest.fn(), create: jest.fn(), delete: jest.fn(), update: jest.fn(), findUnique: jest.fn() };
  const option = { findMany: jest.fn(), update: jest.fn(), deleteMany: jest.fn(), createMany: jest.fn() };
  const attempt = { count: jest.fn() };
  const transaction = jest.fn();
  const repository = new ExamPrismaRepository({ exam, question, option, attempt, $transaction: transaction } as never);

  beforeEach(() => {
    jest.resetAllMocks();
    transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback({ question, option }));
  });

  it("findByCourseId charge questions et options et mappe vers le domaine", async () => {
    exam.findUnique.mockResolvedValue(examRecord());
    const result = await repository.findByCourseId("c1");
    expect(exam.findUnique).toHaveBeenCalledWith({ where: { courseId: "c1" }, include });
    expect(result).toBeInstanceOf(Exam);
    expect(result?.id).toBe("ex1");
    expect(result?.questions).toHaveLength(1);
    expect(result?.questions[0]!.options.map((option) => option.id)).toEqual(["o1", "o2"]);
  });

  it("findByCourseId renvoie null si introuvable", async () => {
    exam.findUnique.mockResolvedValue(null);
    await expect(repository.findByCourseId("zz")).resolves.toBeNull();
  });

  it("findById interroge par id", async () => {
    exam.findUnique.mockResolvedValue(examRecord());
    expect((await repository.findById("ex1"))?.courseId).toBe("c1");
    expect(exam.findUnique).toHaveBeenCalledWith({ where: { id: "ex1" }, include });
  });

  it("findById renvoie null si introuvable", async () => {
    exam.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("upsertForCourse applique les règles en création et en mise à jour", async () => {
    exam.upsert.mockResolvedValue(examRecord());
    const rules = {
      passingScorePercent: 60, maxAttempts: 2, delayBetweenAttemptsMinutes: 10, timeLimitMinutes: 90,
      questionsPerModule: 3, allowReentry: true, weight: 2,
    };
    const result = await repository.upsertForCourse("c1", rules as never);
    const arg = exam.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ courseId: "c1" });
    expect(arg.update).toEqual(rules);
    expect(arg.create).toEqual({ courseId: "c1", ...rules });
    expect(arg.include).toEqual(include);
    expect(result.id).toBe("ex1");
  });

  it("addQuestion place la question après la dernière", async () => {
    question.findFirst.mockResolvedValue({ order: 4 });
    await repository.addQuestion("ex1", {
      type: "SINGLE_CHOICE", statementHtml: "s", explanation: null, points: 1,
      options: [{ label: "A", isCorrect: true }, { label: "B", isCorrect: false }],
    } as never);
    expect(question.findFirst).toHaveBeenCalledWith({ where: { examId: "ex1" }, orderBy: { order: "desc" } });
    expect(question.create).toHaveBeenCalledWith({
      data: {
        examId: "ex1", type: "SINGLE_CHOICE", statementHtml: "s", explanation: null, points: 1, order: 5,
        options: { create: [{ label: "A", isCorrect: true, order: 0 }, { label: "B", isCorrect: false, order: 1 }] },
      },
    });
  });

  it("addQuestion démarre à l'ordre 0 sans question existante", async () => {
    question.findFirst.mockResolvedValue(null);
    await repository.addQuestion("ex1", { type: "TRUE_FALSE", statementHtml: "s", explanation: null, points: 1, options: [] } as never);
    expect(question.create.mock.calls[0][0].data.order).toBe(0);
  });

  it("removeQuestion supprime par id", async () => {
    await repository.removeQuestion("q1");
    expect(question.delete).toHaveBeenCalledWith({ where: { id: "q1" } });
  });

  const data = {
    type: "SINGLE_CHOICE", statementHtml: "s", explanation: undefined, points: 2,
    options: [{ label: "A", isCorrect: true }, { label: "B", isCorrect: false }],
  };

  it("updateQuestion met les réponses à jour en place si leur nombre est identique", async () => {
    option.findMany.mockResolvedValue([{ id: "o1" }, { id: "o2" }]);
    await repository.updateQuestion("q1", data as never);
    expect(option.findMany).toHaveBeenCalledWith({ where: { questionId: "q1" }, orderBy: { order: "asc" } });
    expect(question.update).toHaveBeenCalledWith({
      where: { id: "q1" },
      data: { type: "SINGLE_CHOICE", statementHtml: "s", explanation: null, points: 2 },
    });
    expect(option.update).toHaveBeenNthCalledWith(1, { where: { id: "o1" }, data: { label: "A", isCorrect: true, order: 0 } });
    expect(option.update).toHaveBeenNthCalledWith(2, { where: { id: "o2" }, data: { label: "B", isCorrect: false, order: 1 } });
    expect(option.deleteMany).not.toHaveBeenCalled();
    expect(option.createMany).not.toHaveBeenCalled();
  });

  it("updateQuestion recrée les réponses si leur nombre change", async () => {
    option.findMany.mockResolvedValue([{ id: "o1" }]);
    await repository.updateQuestion("q1", data as never);
    expect(option.update).not.toHaveBeenCalled();
    expect(option.deleteMany).toHaveBeenCalledWith({ where: { questionId: "q1" } });
    expect(option.createMany).toHaveBeenCalledWith({
      data: [
        { questionId: "q1", label: "A", isCorrect: true, order: 0 },
        { questionId: "q1", label: "B", isCorrect: false, order: 1 },
      ],
    });
  });

  it("countAttemptsForQuestion renvoie 0 si la question n'appartient pas à un examen", async () => {
    question.findUnique.mockResolvedValue({ examId: null });
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(0);
    expect(attempt.count).not.toHaveBeenCalled();
  });

  it("countAttemptsForQuestion renvoie 0 si la question est introuvable", async () => {
    question.findUnique.mockResolvedValue(null);
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(0);
  });

  it("countAttemptsForQuestion compte les tentatives référençant la question", async () => {
    question.findUnique.mockResolvedValue({ examId: "p1" });
    attempt.count.mockResolvedValue(3);
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(3);
    expect(question.findUnique).toHaveBeenCalledWith({ where: { id: "q1" }, select: { examId: true } });
    expect(attempt.count).toHaveBeenCalledWith({ where: { examId: "p1", questionIds: { array_contains: "q1" } } });
  });
});
