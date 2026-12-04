import { PERMISSIONS_KEY } from "@shared/decorators";
import { NotFoundDomainError } from "@shared/errors";

import { PublicEnrollmentsController } from "./public-enrollments.controller";
import { PublicLearnerDashboardController } from "./public-learner-dashboard.controller";

const permissionsOf = (method: keyof PublicEnrollmentsController) =>
  Reflect.getMetadata(PERMISSIONS_KEY, PublicEnrollmentsController.prototype[method]);

describe("PublicEnrollmentsController", () => {
  const enrollIn = { execute: jest.fn() };
  const list = { listForUser: jest.fn() };
  const recordView = { execute: jest.fn() };
  const accessibleModules = { execute: jest.fn() };
  const canAccessExam = { execute: jest.fn() };
  const getEnrollment = { executeOwned: jest.fn() };
  const courses = { findManyInTenant: jest.fn(), findByIdInTenant: jest.fn() };
  const courseContent = { execute: jest.fn() };
  const lesson = { execute: jest.fn(), authorize: jest.fn() };
  const assessment = { forModuleQuiz: jest.fn(), forExam: jest.fn() };
  const pay = { execute: jest.fn() };
  const locales = { execute: jest.fn() };
  const progressOf = { execute: jest.fn() };
  const user = { userId: "u1" } as never;

  const controller = new PublicEnrollmentsController(
    enrollIn as never,
    list as never,
    recordView as never,
    accessibleModules as never,
    canAccessExam as never,
    getEnrollment as never,
    courses as never,
    courseContent as never,
    lesson as never,
    assessment as never,
    pay as never,
    locales as never,
    progressOf as never,
  );

  beforeEach(() => jest.resetAllMocks());

  it.each([
    ["enroll", ["learner.enroll"]],
    ["myEnrollments", ["learner.view-own-enrollments"]],
    ["pay", ["learner.enroll"]],
    ["courseContent", ["learner.take-lesson"]],
    ["locales", ["learner.take-lesson"]],
    ["lesson", ["learner.take-lesson"]],
    ["quizOverview", ["learner.take-assessment"]],
    ["examOverview", ["learner.take-assessment"]],
    ["recordView", ["learner.take-lesson"]],
    ["modulesAccess", ["learner.take-lesson"]],
    ["examAccess", ["learner.take-assessment"]],
  ] as const)("sécurité : %s exige %j", (method, expected) => {
    expect(permissionsOf(method)).toEqual(expected);
  });

  it("enroll : utilise l'utilisateur et le tenant du jeton, renvoie un résumé", async () => {
    enrollIn.execute.mockResolvedValue({ id: "e1", status: "ACTIVE", pricePaid: 5, secret: "x" });
    const res = await controller.enroll(user, "t1", { courseId: "c1", locale: "fr" } as never);
    expect(enrollIn.execute).toHaveBeenCalledWith({ userId: "u1", tenantId: "t1", courseId: "c1", locale: "fr" });
    expect(res).toEqual({ id: "e1", status: "ACTIVE", pricePaid: 5 });
  });

  it("enroll : propage les erreurs de domaine", async () => {
    enrollIn.execute.mockRejectedValue(new NotFoundDomainError("c"));
    await expect(controller.enroll(user, "t1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("myEnrollments : joint les cours en une requête, null si cours absent", async () => {
    list.listForUser.mockResolvedValue([
      { id: "e1", courseId: "c1", status: "ACTIVE", pricePaid: 1, currency: "XOF", expiresAt: null, completedAt: null },
      { id: "e2", courseId: "c2", status: "ACTIVE", pricePaid: 2, currency: "XOF", expiresAt: null, completedAt: null },
    ]);
    courses.findManyInTenant.mockResolvedValue([{ id: "c1", title: "Titre", coverImageUrl: "http://img" }]);
    progressOf.execute.mockResolvedValue(
      new Map([
        ["e1", { progressPercent: 50, completedLessons: 1, totalLessons: 2, lastLessonId: "l1", lastAccessedAt: new Date("2026-02-01") }],
      ]),
    );
    const res = await controller.myEnrollments(user, "t1");
    expect(progressOf.execute).toHaveBeenCalledTimes(1);
    expect(res[0]).toMatchObject({ progressPercent: 50, completedLessons: 1, totalLessons: 2, lastLessonId: "l1" });
    expect(res[1]).not.toHaveProperty("progressPercent");
    expect(list.listForUser).toHaveBeenCalledWith("u1");
    expect(courses.findManyInTenant).toHaveBeenCalledWith(["c1", "c2"], "t1");
    expect(res[0]).toMatchObject({ id: "e1", courseTitle: "Titre", courseCoverImageUrl: "http://img" });
    expect(res[1]).toMatchObject({ id: "e2", courseTitle: null, courseCoverImageUrl: null });
  });

  it("pay : transmet inscription, utilisateur, tenant et méthode", async () => {
    pay.execute.mockResolvedValue({ url: "https://pay" });
    expect(await controller.pay(user, "t1", "e1", { method: "CARD" } as never)).toEqual({ url: "https://pay" });
    expect(pay.execute).toHaveBeenCalledWith({ enrollmentId: "e1", userId: "u1", tenantId: "t1", method: "CARD" });
  });

  it("pay : limité à 10 requêtes par minute (throttle)", () => {
    const limit = Reflect.getMetadata("THROTTLER:LIMITdefault", PublicEnrollmentsController.prototype.pay);
    const ttl = Reflect.getMetadata("THROTTLER:TTLdefault", PublicEnrollmentsController.prototype.pay);
    expect(limit).toBe(10);
    expect(ttl).toBe(60_000);
  });

  it("courseContent / locales / lesson / quiz / exam délèguent avec utilisateur et tenant", async () => {
    courseContent.execute.mockResolvedValue("content");
    expect(await controller.courseContent(user, "t1", "e1", { locale: "en" } as never)).toBe("content");
    expect(courseContent.execute).toHaveBeenCalledWith("e1", "u1", "t1", "en");

    locales.execute.mockResolvedValue(["fr"]);
    expect(await controller.locales(user, "t1", "e1")).toEqual(["fr"]);
    expect(locales.execute).toHaveBeenCalledWith("e1", "u1", "t1");

    lesson.execute.mockResolvedValue("lesson");
    expect(await controller.lesson(user, "t1", "e1", "l1", { locale: "fr" } as never)).toBe("lesson");
    expect(lesson.execute).toHaveBeenCalledWith("e1", "l1", "u1", "t1", "fr");

    assessment.forModuleQuiz.mockResolvedValue("quiz");
    expect(await controller.quizOverview(user, "t1", "e1", "m1")).toBe("quiz");
    expect(assessment.forModuleQuiz).toHaveBeenCalledWith("e1", "m1", "u1", "t1");

    assessment.forExam.mockResolvedValue("exam");
    expect(await controller.examOverview(user, "t1", "e1")).toBe("exam");
    expect(assessment.forExam).toHaveBeenCalledWith("e1", "u1", "t1");
  });

  it("recordView : autorise AVANT d'enregistrer la consultation", async () => {
    const res = await controller.recordView(user, "t1", "e1", "l1", { watchedPercent: 80 } as never);
    expect(lesson.authorize).toHaveBeenCalledWith("e1", "l1", "u1", "t1", false);
    expect(recordView.execute).toHaveBeenCalledWith("e1", "l1", 80);
    expect(lesson.authorize.mock.invocationCallOrder[0]).toBeLessThan(recordView.execute.mock.invocationCallOrder[0]!);
    expect(res).toEqual({ enrollmentId: "e1", lessonId: "l1" });
  });

  it("recordView : n'enregistre rien si l'autorisation échoue", async () => {
    lesson.authorize.mockRejectedValue(new NotFoundDomainError("l"));
    await expect(controller.recordView(user, "t1", "e1", "l1", { watchedPercent: 1 } as never)).rejects.toBeInstanceOf(
      NotFoundDomainError,
    );
    expect(recordView.execute).not.toHaveBeenCalled();
  });

  describe("modulesAccess / examAccess", () => {
    it("modulesAccess : vérifie la propriété puis calcule les modules accessibles", async () => {
      getEnrollment.executeOwned.mockResolvedValue({ courseId: "c1" });
      courses.findByIdInTenant.mockResolvedValue({ progressionMode: "SEQUENTIAL" });
      accessibleModules.execute.mockResolvedValue(["m1"]);
      expect(await controller.modulesAccess(user, "t1", "e1", "c1")).toEqual(["m1"]);
      expect(getEnrollment.executeOwned).toHaveBeenCalledWith("e1", "u1", "t1");
      expect(courses.findByIdInTenant).toHaveBeenCalledWith("c1", "t1");
      expect(accessibleModules.execute).toHaveBeenCalledWith("e1", "c1", "SEQUENTIAL");
    });

    it("renvoie 404 uniforme si l'inscription porte sur une autre formation", async () => {
      getEnrollment.executeOwned.mockResolvedValue({ courseId: "autre" });
      await expect(controller.modulesAccess(user, "t1", "e1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
      await expect(controller.examAccess(user, "t1", "e1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(accessibleModules.execute).not.toHaveBeenCalled();
      expect(canAccessExam.execute).not.toHaveBeenCalled();
    });

    it("propage l'erreur si l'inscription n'appartient pas à l'appelant", async () => {
      getEnrollment.executeOwned.mockRejectedValue(new NotFoundDomainError("e1"));
      await expect(controller.examAccess(user, "t1", "e1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
    });

    it("examAccess : renvoie canAccess", async () => {
      getEnrollment.executeOwned.mockResolvedValue({ courseId: "c1" });
      canAccessExam.execute.mockResolvedValue(true);
      expect(await controller.examAccess(user, "t1", "e1", "c1")).toEqual({ canAccess: true });
      expect(canAccessExam.execute).toHaveBeenCalledWith("e1", "c1");
    });
  });
});

describe("PublicLearnerDashboardController", () => {
  const useCase = { execute: jest.fn() };
  const controller = new PublicLearnerDashboardController(useCase as never);

  it("exige learner.view-own-enrollments", () => {
    expect(
      Reflect.getMetadata(PERMISSIONS_KEY, PublicLearnerDashboardController.prototype.dashboard),
    ).toEqual(["learner.view-own-enrollments"]);
  });

  it("délègue avec l'utilisateur et le tenant", async () => {
    useCase.execute.mockResolvedValue({ inProgress: [] });
    expect(await controller.dashboard({ userId: "u1" } as never, "t1")).toEqual({ inProgress: [] });
    expect(useCase.execute).toHaveBeenCalledWith("u1", "t1");
  });
});
