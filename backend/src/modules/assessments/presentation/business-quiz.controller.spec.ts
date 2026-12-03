import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessQuizController } from "./business-quiz.controller";

describe("BusinessQuizController", () => {
  const configure = { execute: jest.fn() };
  const manage = { addQuestion: jest.fn(), removeQuestion: jest.fn(), updateQuestion: jest.fn() };
  const grant = { forQuiz: jest.fn() };
  const content = { assertModuleInTenant: jest.fn() };
  const repo = { findByModuleId: jest.fn() };
  const controller = new BusinessQuizController(configure as never, manage as never, grant as never, content as never, repo as never);

  const quiz = {
    id: "qz1",
    moduleId: "m1",
    passingRules: { passingScorePercent: 70, maxAttempts: 3, delayBetweenAttemptsMinutes: 5, timeLimitMinutes: 20 },
    questionsToDraw: 4,
    shuffleQuestions: true,
    shuffleAnswers: false,
    resultsDisplay: "SCORE_ONLY",
    requireLiveAttendance: false,
    weight: 1,
    questions: [{ id: "q1", type: "SINGLE_CHOICE", statementHtml: "s", explanation: null, points: 1, order: 0, options: [{ id: "o", label: "A", isCorrect: true, order: 0 }] }],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    content.assertModuleInTenant.mockResolvedValue("c1");
  });

  it.each(["findOne", "configure", "addQuestion", "updateQuestion", "removeQuestion", "grantAttempts"] as const)("la route %s exige courses.manage", (method) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessQuizController.prototype[method])).toEqual(["courses.manage"]);
  });

  it("findOne vérifie le tenant et aplatit le quiz", async () => {
    repo.findByModuleId.mockResolvedValue(quiz);
    const result = await controller.findOne("t1", "m1");
    expect(content.assertModuleInTenant).toHaveBeenCalledWith("m1", "t1");
    expect(result).toMatchObject({ id: "qz1", moduleId: "m1", passingScorePercent: 70, maxAttempts: 3, questionsToDraw: 4, resultsDisplay: "SCORE_ONLY" });
    expect(result.questions[0]!.options[0]).toEqual({ id: "o", label: "A", isCorrect: true, order: 0 });
  });

  it("findOne lève NotFound sans quiz", async () => {
    repo.findByModuleId.mockResolvedValue(null);
    await expect(controller.findOne("t1", "m1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("findOne n'interroge pas le dépôt si le module est hors tenant", async () => {
    content.assertModuleInTenant.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.findOne("t2", "m1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(repo.findByModuleId).not.toHaveBeenCalled();
  });

  it("configure délègue et renvoie l'id", async () => {
    configure.execute.mockResolvedValue({ id: "qz1" });
    const dto = { passingScorePercent: 50 } as never;
    await expect(controller.configure("t1", "m1", dto)).resolves.toEqual({ id: "qz1" });
    expect(configure.execute).toHaveBeenCalledWith("m1", dto);
  });

  it("addQuestion résout le quiz puis ajoute", async () => {
    repo.findByModuleId.mockResolvedValue(quiz);
    const dto = { type: "x" } as never;
    await expect(controller.addQuestion("t1", "m1", dto)).resolves.toEqual({ moduleId: "m1" });
    expect(manage.addQuestion).toHaveBeenCalledWith("qz1", dto);
  });

  it("addQuestion lève NotFound si le quiz n'est pas configuré", async () => {
    repo.findByModuleId.mockResolvedValue(null);
    await expect(controller.addQuestion("t1", "m1", {} as never)).rejects.toThrow(/Configurez les règles/);
    expect(manage.addQuestion).not.toHaveBeenCalled();
  });

  it("removeQuestion supprime et confirme", async () => {
    repo.findByModuleId.mockResolvedValue(quiz);
    await expect(controller.removeQuestion("t1", "m1", "q9")).resolves.toEqual({ questionId: "q9", deleted: true });
    expect(manage.removeQuestion).toHaveBeenCalledWith("qz1", "q9");
  });

  it("removeQuestion lève NotFound sans quiz", async () => {
    repo.findByModuleId.mockResolvedValue(null);
    await expect(controller.removeQuestion("t1", "m1", "q9")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("grantAttempts transmet courseId, userId et dto", async () => {
    repo.findByModuleId.mockResolvedValue(quiz);
    const result = await controller.grantAttempts("t1", "m1", { enrollmentId: "en1", extraAttempts: 2 } as never, { userId: "u1" } as never);
    expect(grant.forQuiz).toHaveBeenCalledWith("en1", "qz1", 2, "u1", "c1");
    expect(result).toEqual({ enrollmentId: "en1", extraAttempts: 2 });
  });

  it("grantAttempts lève NotFound sans quiz", async () => {
    repo.findByModuleId.mockResolvedValue(null);
    await expect(controller.grantAttempts("t1", "m1", {} as never, { userId: "u" } as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(grant.forQuiz).not.toHaveBeenCalled();
  });

  it("updateQuestion résout le parent puis délègue le remplacement", async () => {
    repo.findByModuleId.mockResolvedValue(quiz);
    manage.updateQuestion.mockResolvedValue({ attemptsCount: 1, answersAffected: 0 });
    const dto = { type: "x" } as never;
    await expect(controller.updateQuestion("t1", "m1", "q9", dto)).resolves.toEqual({ attemptsCount: 1, answersAffected: 0 });
    expect(manage.updateQuestion).toHaveBeenCalledWith("qz1", "q9", dto);
  });

  it("updateQuestion lève NotFound sans parent configuré", async () => {
    repo.findByModuleId.mockResolvedValue(null);
    await expect(controller.updateQuestion("t1", "m1", "q9", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(manage.updateQuestion).not.toHaveBeenCalled();
  });
});
