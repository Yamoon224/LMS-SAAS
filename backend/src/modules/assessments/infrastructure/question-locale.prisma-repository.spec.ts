import { QuestionLocalePrismaRepository } from "./question-locale.prisma-repository";

describe("QuestionLocalePrismaRepository", () => {
  const question = { findMany: jest.fn(), findFirst: jest.fn() };
  const questionLocale = { upsert: jest.fn(), findMany: jest.fn() };
  const attempt = { findUnique: jest.fn() };
  const repository = new QuestionLocalePrismaRepository({ question, questionLocale, attempt } as never);
  const ownership = (courseId: string) => ({ OR: [{ quiz: { module: { courseId } } }, { exam: { courseId } }] });

  beforeEach(() => jest.resetAllMocks());

  it("listTranslatableQuestions filtre sur le cours et distingue quiz/examen", async () => {
    question.findMany.mockResolvedValue([
      { id: "q1", examId: null, statementHtml: "s1", explanation: "e1", options: [{ id: "o1", label: "A", isCorrect: true }] },
      { id: "q2", examId: "ex1", statementHtml: "s2", explanation: null, options: [] },
    ]);
    const result = await repository.listTranslatableQuestions("c1");
    expect(question.findMany).toHaveBeenCalledWith({
      where: ownership("c1"),
      include: { options: { orderBy: { order: "asc" } } },
      orderBy: [{ order: "asc" }],
    });
    expect(result).toEqual([
      { id: "q1", scope: "QUIZ", statementHtml: "s1", explanation: "e1", options: [{ id: "o1", label: "A" }] },
      { id: "q2", scope: "EXAM", statementHtml: "s2", explanation: null, options: [] },
    ]);
  });

  it("upsert refuse une question d'un autre cours sans rien écrire", async () => {
    question.findFirst.mockResolvedValue(null);
    const ok = await repository.upsert("c1", { questionId: "q9", locale: "en", origin: "AI", statementHtml: "s", explanation: null } as never);
    expect(ok).toBe(false);
    expect(question.findFirst).toHaveBeenCalledWith({ where: { id: "q9", ...ownership("c1") }, select: { id: true } });
    expect(questionLocale.upsert).not.toHaveBeenCalled();
  });

  it("upsert écrit la traduction d'une question du cours", async () => {
    question.findFirst.mockResolvedValue({ id: "q1" });
    const ok = await repository.upsert("c1", {
      questionId: "q1", locale: "en", origin: "AI", statementHtml: "s", explanation: "e", optionLabels: { o1: "A" },
    } as never);
    expect(ok).toBe(true);
    const content = { origin: "AI", statementHtml: "s", explanation: "e", optionLabels: { o1: "A" } };
    expect(questionLocale.upsert).toHaveBeenCalledWith({
      where: { questionId_locale: { questionId: "q1", locale: "en" } },
      update: content,
      create: { questionId: "q1", locale: "en", ...content },
    });
  });

  it("upsert laisse optionLabels indéfini quand il est null", async () => {
    question.findFirst.mockResolvedValue({ id: "q1" });
    await repository.upsert("c1", { questionId: "q1", locale: "en", origin: "MANUAL", statementHtml: "s", explanation: null, optionLabels: null } as never);
    expect(questionLocale.upsert.mock.calls[0][0].update.optionLabels).toBeUndefined();
  });

  it("findForQuestions renvoie [] sans interroger si la liste est vide", async () => {
    await expect(repository.findForQuestions([], "en")).resolves.toEqual([]);
    expect(questionLocale.findMany).not.toHaveBeenCalled();
  });

  it("findForQuestions normalise optionLabels", async () => {
    questionLocale.findMany.mockResolvedValue([
      { questionId: "q1", locale: "en", statementHtml: "s", explanation: null, optionLabels: { o1: "A", o2: 5, o3: null } },
      { questionId: "q2", locale: "en", statementHtml: "s", explanation: null, optionLabels: null },
      { questionId: "q3", locale: "en", statementHtml: "s", explanation: null, optionLabels: ["x"] },
      { questionId: "q4", locale: "en", statementHtml: "s", explanation: null, optionLabels: "str" },
    ]);
    const result = await repository.findForQuestions(["q1", "q2", "q3", "q4"], "en");
    expect(questionLocale.findMany).toHaveBeenCalledWith({ where: { questionId: { in: ["q1", "q2", "q3", "q4"] }, locale: "en" } });
    expect(result.map((row) => row.optionLabels)).toEqual([{ o1: "A" }, null, null, null]);
  });

  it("findCourseIdOfAttempt lit le cours via l'examen", async () => {
    attempt.findUnique.mockResolvedValue({ exam: { courseId: "c1" }, quiz: null });
    await expect(repository.findCourseIdOfAttempt("a1")).resolves.toBe("c1");
  });

  it("findCourseIdOfAttempt lit le cours via le quiz", async () => {
    attempt.findUnique.mockResolvedValue({ exam: null, quiz: { module: { courseId: "c2" } } });
    await expect(repository.findCourseIdOfAttempt("a1")).resolves.toBe("c2");
  });

  it("findCourseIdOfAttempt renvoie null si introuvable", async () => {
    attempt.findUnique.mockResolvedValue(null);
    await expect(repository.findCourseIdOfAttempt("zz")).resolves.toBeNull();
  });
});
