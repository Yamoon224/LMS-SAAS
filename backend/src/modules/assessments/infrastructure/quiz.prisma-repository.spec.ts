import { Quiz } from "../domain/quiz.entity";

import { QuizPrismaRepository } from "./quiz.prisma-repository";

const quizRecord = () => ({
  id: "qz1",
  moduleId: "m1",
  passingScorePercent: 70,
  maxAttempts: 3,
  delayBetweenAttemptsMinutes: 5,
  timeLimitMinutes: 20,
  questionsToDraw: 4,
  shuffleQuestions: true,
  shuffleAnswers: false,
  resultsDisplay: "SCORE_ONLY",
  requireLiveAttendance: false,
  weight: 1,
  questions: [
    {
      id: "q1", quizId: "qz1", type: "SINGLE_CHOICE", statementHtml: "s", explanation: null, points: 1, order: 0, moduleWeight: 1,
      options: [
        { id: "o2", label: "B", isCorrect: false, order: 1 },
        { id: "o1", label: "A", isCorrect: true, order: 0 },
      ],
    },
  ],
});

const include = { questions: { include: { options: true }, orderBy: { order: "asc" } } };

describe("QuizPrismaRepository", () => {
  const quiz = { findUnique: jest.fn(), upsert: jest.fn() };
  const question = { findFirst: jest.fn(), create: jest.fn(), delete: jest.fn(), update: jest.fn(), findUnique: jest.fn() };
  const option = { findMany: jest.fn(), update: jest.fn(), deleteMany: jest.fn(), createMany: jest.fn() };
  const attempt = { count: jest.fn() };
  const transaction = jest.fn();
  const repository = new QuizPrismaRepository({ quiz, question, option, attempt, $transaction: transaction } as never);

  beforeEach(() => {
    jest.resetAllMocks();
    transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback({ question, option }));
  });

  it("findByModuleId charge questions et options et mappe vers le domaine", async () => {
    quiz.findUnique.mockResolvedValue(quizRecord());
    const result = await repository.findByModuleId("m1");
    expect(quiz.findUnique).toHaveBeenCalledWith({ where: { moduleId: "m1" }, include });
    expect(result).toBeInstanceOf(Quiz);
    expect(result?.moduleId).toBe("m1");
    expect(result?.resultsDisplay).toBe("SCORE_ONLY");
    expect(result?.questions[0]!.options.map((option) => option.id)).toEqual(["o1", "o2"]);
  });

  it("findByModuleId renvoie null si introuvable", async () => {
    quiz.findUnique.mockResolvedValue(null);
    await expect(repository.findByModuleId("zz")).resolves.toBeNull();
  });

  it("findById interroge par id", async () => {
    quiz.findUnique.mockResolvedValue(quizRecord());
    expect((await repository.findById("qz1"))?.id).toBe("qz1");
    expect(quiz.findUnique).toHaveBeenCalledWith({ where: { id: "qz1" }, include });
  });

  it("findById renvoie null si introuvable", async () => {
    quiz.findUnique.mockResolvedValue(null);
    await expect(repository.findById("zz")).resolves.toBeNull();
  });

  it("upsertForModule applique les règles en création et en mise à jour", async () => {
    quiz.upsert.mockResolvedValue(quizRecord());
    const rules = {
      passingScorePercent: 70, maxAttempts: 3, delayBetweenAttemptsMinutes: 5, timeLimitMinutes: 20, questionsToDraw: 4,
      shuffleQuestions: true, shuffleAnswers: false, resultsDisplay: "SCORE_ONLY", requireLiveAttendance: false, weight: 1,
    };
    const result = await repository.upsertForModule("m1", rules as never);
    const arg = quiz.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ moduleId: "m1" });
    expect(arg.update).toEqual(rules);
    expect(arg.create).toEqual({ moduleId: "m1", ...rules });
    expect(result.id).toBe("qz1");
  });

  it("addQuestion place la question après la dernière", async () => {
    question.findFirst.mockResolvedValue({ order: 1 });
    await repository.addQuestion("qz1", {
      type: "SINGLE_CHOICE", statementHtml: "s", explanation: "e", points: 2,
      options: [{ label: "A", isCorrect: true }],
    } as never);
    expect(question.findFirst).toHaveBeenCalledWith({ where: { quizId: "qz1" }, orderBy: { order: "desc" } });
    expect(question.create).toHaveBeenCalledWith({
      data: {
        quizId: "qz1", type: "SINGLE_CHOICE", statementHtml: "s", explanation: "e", points: 2, order: 2,
        options: { create: [{ label: "A", isCorrect: true, order: 0 }] },
      },
    });
  });

  it("addQuestion démarre à l'ordre 0 sans question existante", async () => {
    question.findFirst.mockResolvedValue(null);
    await repository.addQuestion("qz1", { type: "TRUE_FALSE", statementHtml: "s", explanation: null, points: 1, options: [] } as never);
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

  it("countAttemptsForQuestion renvoie 0 si la question n'appartient pas à un quiz", async () => {
    question.findUnique.mockResolvedValue({ quizId: null });
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(0);
    expect(attempt.count).not.toHaveBeenCalled();
  });

  it("countAttemptsForQuestion renvoie 0 si la question est introuvable", async () => {
    question.findUnique.mockResolvedValue(null);
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(0);
  });

  it("countAttemptsForQuestion compte les tentatives référençant la question", async () => {
    question.findUnique.mockResolvedValue({ quizId: "p1" });
    attempt.count.mockResolvedValue(3);
    await expect(repository.countAttemptsForQuestion("q1")).resolves.toBe(3);
    expect(question.findUnique).toHaveBeenCalledWith({ where: { id: "q1" }, select: { quizId: true } });
    expect(attempt.count).toHaveBeenCalledWith({ where: { quizId: "p1", questionIds: { array_contains: "q1" } } });
  });
});
