import { PERMISSIONS_KEY } from "@shared/decorators";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessEnrollmentsController } from "./business-enrollments.controller";

const permissionsOf = (method: keyof BusinessEnrollmentsController) =>
  Reflect.getMetadata(PERMISSIONS_KEY, BusinessEnrollmentsController.prototype[method]);

describe("BusinessEnrollmentsController", () => {
  const listEnrollments = { listForCourse: jest.fn() };
  const getEnrollment = { executeInTenant: jest.fn() };
  const validateOffline = { execute: jest.fn() };
  const manage = { suspend: jest.fn(), reactivate: jest.fn(), extendAccess: jest.fn() };
  const resetProgress = { execute: jest.fn() };
  const manualEnroll = { execute: jest.fn() };
  const rejectOffline = { execute: jest.fn() };
  const progressRepo = { listByEnrollment: jest.fn() };
  const courses = { assertCourseInTenant: jest.fn() };
  const users = { findManyByIds: jest.fn() };
  const user = { userId: "admin-1" } as never;

  const controller = new BusinessEnrollmentsController(
    listEnrollments as never,
    getEnrollment as never,
    validateOffline as never,
    manage as never,
    resetProgress as never,
    manualEnroll as never,
    rejectOffline as never,
    progressRepo as never,
    courses as never,
    users as never,
  );

  beforeEach(() => jest.resetAllMocks());

  describe("sécurité (permissions requises)", () => {
    it.each([
      ["list", ["learners.view"]],
      ["findOne", ["learners.view"]],
      ["enrollManually", ["learners.manage"]],
      ["validateOfflinePayment", ["offline-payments.validate"]],
      ["rejectOfflinePayment", ["offline-payments.validate"]],
      ["suspend", ["learners.manage"]],
      ["reactivate", ["learners.manage"]],
      ["extendAccess", ["learners.manage"]],
      ["resetProgress", ["learners.manage"]],
    ] as const)("%s exige %j", (method, expected) => {
      expect(permissionsOf(method)).toEqual(expected);
    });
  });

  describe("list", () => {
    it("vérifie le tenant du cours, joint les apprenants en une requête", async () => {
      listEnrollments.listForCourse.mockResolvedValue([
        { id: "e1", userId: "u1", status: "ACTIVE", pricePaid: 10, expiresAt: null, refusalReason: null, manualEnrollmentNote: null },
        { id: "e2", userId: "u2", status: "PENDING", pricePaid: 0, expiresAt: null, refusalReason: "x", manualEnrollmentNote: "n" },
      ]);
      users.findManyByIds.mockResolvedValue([{ id: "u1", fullName: "Ada L", email: "ada@x.com" }]);
      const res = await controller.list("t1", "c1", "ACTIVE" as never);
      expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
      expect(listEnrollments.listForCourse).toHaveBeenCalledWith("c1", "ACTIVE");
      expect(users.findManyByIds).toHaveBeenCalledTimes(1);
      expect(users.findManyByIds).toHaveBeenCalledWith(["u1", "u2"]);
      expect(res[0]).toMatchObject({ id: "e1", learnerName: "Ada L", email: "ada@x.com" });
      expect(res[1]).toMatchObject({ id: "e2", learnerName: null, email: null, refusalReason: "x" });
    });

    it("n'interroge pas les inscrits si le cours n'est pas du tenant", async () => {
      courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("cours"));
      await expect(controller.list("t1", "c9")).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(listEnrollments.listForCourse).not.toHaveBeenCalled();
    });
  });

  describe("enrollManually", () => {
    it("délègue avec tenant et auteur, renvoie l'inscription aplatie + invited", async () => {
      manualEnroll.execute.mockResolvedValue({
        enrollment: {
          id: "e1",
          userId: "u1",
          courseId: "c1",
          status: "ACTIVE",
          pricePaid: 0,
          expiresAt: null,
          refusalReason: null,
          manualEnrollmentNote: "motif",
        },
        invited: true,
      });
      const dto = { courseId: "c1", email: "a@x.com", firstName: "A", lastName: "B", reason: "motif" };
      const res = await controller.enrollManually("t1", dto as never, user);
      expect(manualEnroll.execute).toHaveBeenCalledWith({ tenantId: "t1", ...dto, enrolledByUserId: "admin-1" });
      expect(res).toEqual({
        id: "e1",
        userId: "u1",
        courseId: "c1",
        status: "ACTIVE",
        pricePaid: 0,
        expiresAt: null,
        refusalReason: null,
        manualEnrollmentNote: "motif",
        invited: true,
      });
    });
  });

  describe("findOne", () => {
    it("compte les leçons terminées", async () => {
      getEnrollment.executeInTenant.mockResolvedValue({ id: "e1", userId: "u1", courseId: "c1", status: "ACTIVE" });
      progressRepo.listByEnrollment.mockResolvedValue([
        { state: "COMPLETED" },
        { state: "IN_PROGRESS" },
        { state: "COMPLETED" },
      ]);
      const res = await controller.findOne("t1", "e1");
      expect(getEnrollment.executeInTenant).toHaveBeenCalledWith("e1", "t1");
      expect(res.progress).toEqual({ totalLessons: 3, completedLessons: 2 });
      expect(res.id).toBe("e1");
    });

    it("propage 404 et ne lit pas la progression", async () => {
      getEnrollment.executeInTenant.mockRejectedValue(new NotFoundDomainError("e"));
      await expect(controller.findOne("t1", "e1")).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(progressRepo.listByEnrollment).not.toHaveBeenCalled();
    });
  });

  describe("actions sur une inscription : contrôle du tenant AVANT l'action", () => {
    const cases: Array<[string, () => Promise<unknown>, jest.Mock, unknown[], unknown]> = [
      [
        "validateOfflinePayment",
        () => controller.validateOfflinePayment("t1", "e1", { reference: "R", declaredAmount: 50 } as never, user),
        validateOffline.execute,
        [{ enrollmentId: "e1", reference: "R", declaredAmount: 50, validatedByUserId: "admin-1" }],
        { enrollmentId: "e1", validated: true },
      ],
      [
        "rejectOfflinePayment",
        () => controller.rejectOfflinePayment("t1", "e1", { reason: "faux" } as never),
        rejectOffline.execute,
        [{ enrollmentId: "e1", reason: "faux" }],
        { enrollmentId: "e1", status: "REFUSED" },
      ],
      ["suspend", () => controller.suspend("t1", "e1"), manage.suspend, ["e1"], { enrollmentId: "e1", status: "SUSPENDED" }],
      ["reactivate", () => controller.reactivate("t1", "e1"), manage.reactivate, ["e1"], { enrollmentId: "e1", status: "ACTIVE" }],
      [
        "extendAccess",
        () => controller.extendAccess("t1", "e1", { additionalDays: 30 } as never),
        manage.extendAccess,
        ["e1", 30],
        { enrollmentId: "e1" },
      ],
      ["resetProgress", () => controller.resetProgress("t1", "e1"), resetProgress.execute, ["e1"], { enrollmentId: "e1", reset: true }],
    ];

    it.each(cases)("%s : délègue puis renvoie le résultat", async (_n, call, target, args, expected) => {
      getEnrollment.executeInTenant.mockResolvedValue({});
      expect(await call()).toEqual(expected);
      expect(getEnrollment.executeInTenant).toHaveBeenCalledWith("e1", "t1");
      expect(target).toHaveBeenCalledWith(...args);
    });

    it.each(cases)("%s : n'agit pas si l'inscription est d'un autre tenant", async (_n, call, target) => {
      getEnrollment.executeInTenant.mockRejectedValue(new NotFoundDomainError("e1"));
      await expect(call()).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(target).not.toHaveBeenCalled();
    });
  });
});
