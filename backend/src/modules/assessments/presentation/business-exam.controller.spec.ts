import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessExamController } from "./business-exam.controller";

describe("BusinessExamController", () => {
  const configure = { execute: jest.fn() };
  const manage = { addQuestion: jest.fn(), removeQuestion: jest.fn(), updateQuestion: jest.fn() };
  const grant = { forExam: jest.fn() };
  const list = { execute: jest.fn() };
  const courses = { assertCourseInTenant: jest.fn() };
  const repo = { findByCourseId: jest.fn() };
  const controller = new BusinessExamController(configure as never, manage as never, grant as never, list as never, courses as never, repo as never);

  const exam = {
    id: "ex1",
    courseId: "c1",
    passingRules: { passingScorePercent: 60, maxAttempts: 2, delayBetweenAttemptsMinutes: 0, timeLimitMinutes: 90 },
    questionsPerModule: 3,
    allowReentry: true,
    weight: 2,
    questions: [{ id: "q1", type: "TRUE_FALSE", statementHtml: "s", explanation: null, points: 1, order: 0, options: [] }],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    courses.assertCourseInTenant.mockResolvedValue(undefined);
  });

  it.each(["findOne", "listAttempts", "configure", "addQuestion", "updateQuestion", "removeQuestion", "grantAttempts"] as const)(
    "la route %s exige courses.manage",
    (method) => {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessExamController.prototype[method])).toEqual(["courses.manage"]);
    },
  );

  it("findOne vérifie le tenant et aplatit l'examen", async () => {
    repo.findByCourseId.mockResolvedValue(exam);
    const result = await controller.findOne("t1", "c1");
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(result).toMatchObject({ id: "ex1", courseId: "c1", passingScorePercent: 60, timeLimitMinutes: 90, questionsPerModule: 3, allowReentry: true, weight: 2 });
    expect(result.questions).toHaveLength(1);
  });

  it("findOne lève NotFound sans examen", async () => {
    repo.findByCourseId.mockResolvedValue(null);
    await expect(controller.findOne("t1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("findOne ne lit pas l'examen d'un cours hors tenant", async () => {
    courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.findOne("t2", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(repo.findByCourseId).not.toHaveBeenCalled();
  });

  it("listAttempts délègue après contrôle du tenant", async () => {
    list.execute.mockResolvedValue([{ id: "a" }]);
    await expect(controller.listAttempts("t1", "c1")).resolves.toEqual([{ id: "a" }]);
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(list.execute).toHaveBeenCalledWith("c1");
  });

  it("configure délègue et renvoie l'id", async () => {
    configure.execute.mockResolvedValue({ id: "ex1" });
    const dto = { passingScorePercent: 50 } as never;
    await expect(controller.configure("t1", "c1", dto)).resolves.toEqual({ id: "ex1" });
    expect(configure.execute).toHaveBeenCalledWith("c1", dto);
  });

  it("addQuestion résout l'examen puis ajoute", async () => {
    repo.findByCourseId.mockResolvedValue(exam);
    const dto = { type: "x" } as never;
    await expect(controller.addQuestion("t1", "c1", dto)).resolves.toEqual({ courseId: "c1" });
    expect(manage.addQuestion).toHaveBeenCalledWith("ex1", dto);
  });

  it("addQuestion lève NotFound si l'examen n'est pas configuré", async () => {
    repo.findByCourseId.mockResolvedValue(null);
    await expect(controller.addQuestion("t1", "c1", {} as never)).rejects.toThrow(/Configurez les règles/);
    expect(manage.addQuestion).not.toHaveBeenCalled();
  });

  it("removeQuestion supprime et confirme", async () => {
    repo.findByCourseId.mockResolvedValue(exam);
    await expect(controller.removeQuestion("t1", "c1", "q9")).resolves.toEqual({ questionId: "q9", deleted: true });
    expect(manage.removeQuestion).toHaveBeenCalledWith("ex1", "q9");
  });

  it("grantAttempts transmet les bons arguments", async () => {
    repo.findByCourseId.mockResolvedValue(exam);
    const result = await controller.grantAttempts("t1", "c1", { enrollmentId: "en1", extraAttempts: 1 } as never, { userId: "u1" } as never);
    expect(grant.forExam).toHaveBeenCalledWith("en1", "ex1", 1, "u1", "c1");
    expect(result).toEqual({ enrollmentId: "en1", extraAttempts: 1 });
  });

  it("grantAttempts lève NotFound sans examen", async () => {
    repo.findByCourseId.mockResolvedValue(null);
    await expect(controller.grantAttempts("t1", "c1", {} as never, { userId: "u" } as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(grant.forExam).not.toHaveBeenCalled();
  });

  it("updateQuestion résout le parent puis délègue le remplacement", async () => {
    repo.findByCourseId.mockResolvedValue(exam);
    manage.updateQuestion.mockResolvedValue({ attemptsCount: 1, answersAffected: 0 });
    const dto = { type: "x" } as never;
    await expect(controller.updateQuestion("t1", "c1", "q9", dto)).resolves.toEqual({ attemptsCount: 1, answersAffected: 0 });
    expect(manage.updateQuestion).toHaveBeenCalledWith("ex1", "q9", dto);
  });

  it("updateQuestion lève NotFound sans parent configuré", async () => {
    repo.findByCourseId.mockResolvedValue(null);
    await expect(controller.updateQuestion("t1", "c1", "q9", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(manage.updateQuestion).not.toHaveBeenCalled();
  });
});
