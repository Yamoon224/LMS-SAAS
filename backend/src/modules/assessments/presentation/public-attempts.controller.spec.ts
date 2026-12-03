import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { PublicAttemptsController } from "./public-attempts.controller";

describe("PublicAttemptsController", () => {
  const auth = { assertCanStartQuiz: jest.fn(), assertCanStartExam: jest.fn(), assertAttemptOwned: jest.fn() };
  const startQuiz = { execute: jest.fn() };
  const startExam = { execute: jest.fn() };
  const submitAnswer = { execute: jest.fn() };
  const submitAttempt = { execute: jest.fn() };
  const getAttempt = { getState: jest.fn(), getResult: jest.fn() };
  const localize = { state: jest.fn(), result: jest.fn() };
  const controller = new PublicAttemptsController(
    auth as never,
    startQuiz as never,
    startExam as never,
    submitAnswer as never,
    submitAttempt as never,
    getAttempt as never,
    localize as never,
  );
  const user = { userId: "u1" } as never;

  beforeEach(() => jest.resetAllMocks());

  it.each(["startQuiz", "startExam", "getAttempt", "getResult", "submitAnswer", "submit"] as const)(
    "la route %s exige learner.take-assessment",
    (method) => {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicAttemptsController.prototype[method])).toEqual(["learner.take-assessment"]);
    },
  );

  it("startQuiz autorise puis démarre", async () => {
    const startedAt = new Date();
    startQuiz.execute.mockResolvedValue({ id: "a1", startedAt, secret: 1 });
    const result = await controller.startQuiz(user, "t1", "q1", "en1");
    expect(auth.assertCanStartQuiz).toHaveBeenCalledWith("en1", "q1", "u1", "t1");
    expect(startQuiz.execute).toHaveBeenCalledWith("en1", "q1");
    expect(result).toEqual({ attemptId: "a1", startedAt });
  });

  it("startQuiz ne démarre pas si l'autorisation échoue", async () => {
    auth.assertCanStartQuiz.mockRejectedValue(new NotFoundDomainError("nope"));
    await expect(controller.startQuiz(user, "t1", "q1", "en1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(startQuiz.execute).not.toHaveBeenCalled();
  });

  it("startExam autorise puis démarre", async () => {
    const startedAt = new Date();
    startExam.execute.mockResolvedValue({ id: "a2", startedAt });
    const result = await controller.startExam(user, "t1", "x1", "en1");
    expect(auth.assertCanStartExam).toHaveBeenCalledWith("en1", "x1", "u1", "t1");
    expect(startExam.execute).toHaveBeenCalledWith("en1", "x1");
    expect(result).toEqual({ attemptId: "a2", startedAt });
  });

  it("startExam ne démarre pas si l'autorisation échoue", async () => {
    auth.assertCanStartExam.mockRejectedValue(new NotFoundDomainError("nope"));
    await expect(controller.startExam(user, "t1", "x1", "en1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(startExam.execute).not.toHaveBeenCalled();
  });

  it("getAttempt vérifie la propriété puis renvoie l'état", async () => {
    getAttempt.getState.mockResolvedValue({ s: 1 });
    localize.state.mockResolvedValue({ s: "localisé" });
    await expect(controller.getAttempt(user, "t1", "a1", "en")).resolves.toEqual({ s: "localisé" });
    expect(localize.state).toHaveBeenCalledWith({ s: 1 }, "en");
    expect(auth.assertAttemptOwned).toHaveBeenCalledWith("a1", "u1", "t1");
  });

  it("getAttempt ne lit rien si la tentative n'appartient pas à l'utilisateur", async () => {
    auth.assertAttemptOwned.mockRejectedValue(new NotFoundDomainError("nope"));
    await expect(controller.getAttempt(user, "t1", "a1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(getAttempt.getState).not.toHaveBeenCalled();
  });

  it("getResult vérifie la propriété puis renvoie le résultat", async () => {
    getAttempt.getResult.mockResolvedValue({ r: 1 });
    localize.result.mockResolvedValue({ r: "localisé" });
    await expect(controller.getResult(user, "t1", "a1", "fr")).resolves.toEqual({ r: "localisé" });
    expect(localize.result).toHaveBeenCalledWith({ r: 1 }, "fr");
    expect(auth.assertAttemptOwned).toHaveBeenCalledWith("a1", "u1", "t1");
    expect(getAttempt.getResult).toHaveBeenCalledWith("a1");
  });

  it("submitAnswer vérifie la propriété puis enregistre", async () => {
    const dto = { questionId: "q", optionIds: ["o"] } as never;
    await expect(controller.submitAnswer(user, "t1", "a1", dto)).resolves.toEqual({ attemptId: "a1" });
    expect(auth.assertAttemptOwned).toHaveBeenCalledWith("a1", "u1", "t1");
    expect(submitAnswer.execute).toHaveBeenCalledWith("a1", dto);
  });

  it("submitAnswer n'enregistre pas si non autorisé", async () => {
    auth.assertAttemptOwned.mockRejectedValue(new NotFoundDomainError("nope"));
    await expect(controller.submitAnswer(user, "t1", "a1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(submitAnswer.execute).not.toHaveBeenCalled();
  });

  it("submit vérifie la propriété puis soumet", async () => {
    await expect(controller.submit(user, "t1", "a1")).resolves.toEqual({ attemptId: "a1" });
    expect(auth.assertAttemptOwned).toHaveBeenCalledWith("a1", "u1", "t1");
    expect(submitAttempt.execute).toHaveBeenCalledWith("a1");
  });
});
