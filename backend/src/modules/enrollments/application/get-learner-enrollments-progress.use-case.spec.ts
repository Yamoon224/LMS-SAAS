import type { CourseContentFacade } from "@modules/course-content/course-content.facade";

import { EnrollmentStatus } from "../domain/enrollment-status";
import { ProgressState } from "../domain/progress-state";
import type { ProgressRepositoryPort } from "../domain/progress.repository.port";

import { buildEnrollment, buildProgress } from "./enrollment-test-helpers";
import { GetLearnerEnrollmentsProgressUseCase } from "./get-learner-enrollments-progress.use-case";

const lesson = (id: string) => ({
  id,
  isCompletedBy: (p: { opened: boolean }) => p.opened,
});

describe("GetLearnerEnrollmentsProgressUseCase", () => {
  function build(activity: { enrollmentId: string; lessonId: string; opened: boolean; updatedAt: Date }[]) {
    const progressRepository = {
      listActivityByEnrollments: jest.fn().mockResolvedValue(
        activity.map((a) => ({
          enrollmentId: a.enrollmentId,
          updatedAt: a.updatedAt,
          progress: buildProgress({
            enrollmentId: a.enrollmentId,
            lessonId: a.lessonId,
            opened: a.opened,
            state: ProgressState.IN_PROGRESS,
          }),
        })),
      ),
    } as unknown as ProgressRepositoryPort;
    const courseContentFacade = {
      listModules: jest.fn().mockImplementation(async (courseId: string) => [{ id: `${courseId}-m1` }]),
      listLessons: jest.fn().mockResolvedValue([lesson("l1"), lesson("l2"), lesson("l3"), lesson("l4")]),
    } as unknown as CourseContentFacade;
    return { progressRepository, courseContentFacade, useCase: new GetLearnerEnrollmentsProgressUseCase(progressRepository, courseContentFacade) };
  }

  it("calcule pourcentage, leçons et dernière leçon consultée (la plus récente d'abord)", async () => {
    const { useCase, progressRepository } = build([
      { enrollmentId: "e1", lessonId: "l2", opened: true, updatedAt: new Date("2026-03-02") },
      { enrollmentId: "e1", lessonId: "l1", opened: true, updatedAt: new Date("2026-03-01") },
    ]);
    const result = await useCase.execute([buildEnrollment({ id: "e1", courseId: "c1" })]);
    expect(progressRepository.listActivityByEnrollments).toHaveBeenCalledWith(["e1"]);
    expect(result.get("e1")).toEqual({
      progressPercent: 50,
      completedLessons: 2,
      totalLessons: 4,
      lastLessonId: "l2",
      lastAccessedAt: new Date("2026-03-02"),
    });
  });

  it("ignore une leçon non ouverte ou retirée du programme pour « Reprendre »", async () => {
    const { useCase } = build([
      { enrollmentId: "e1", lessonId: "supprimee", opened: true, updatedAt: new Date("2026-03-03") },
      { enrollmentId: "e1", lessonId: "l3", opened: false, updatedAt: new Date("2026-03-02") },
      { enrollmentId: "e1", lessonId: "l1", opened: true, updatedAt: new Date("2026-03-01") },
    ]);
    const result = await useCase.execute([buildEnrollment({ id: "e1" })]);
    expect(result.get("e1")).toMatchObject({ lastLessonId: "l1", completedLessons: 1, progressPercent: 25 });
  });

  it("sans progression : 0 % et pas de dernière leçon", async () => {
    const { useCase } = build([]);
    const result = await useCase.execute([buildEnrollment({ id: "e1" })]);
    expect(result.get("e1")).toEqual({ progressPercent: 0, completedLessons: 0, totalLessons: 4, lastLessonId: null, lastAccessedAt: null });
  });

  it("lit le programme une seule fois par formation et les progressions en une requête", async () => {
    const { useCase, progressRepository, courseContentFacade } = build([]);
    await useCase.execute([
      buildEnrollment({ id: "e1", courseId: "c1" }),
      buildEnrollment({ id: "e2", courseId: "c1", status: EnrollmentStatus.COMPLETED }),
      buildEnrollment({ id: "e3", courseId: "c2" }),
    ]);
    expect(progressRepository.listActivityByEnrollments).toHaveBeenCalledTimes(1);
    expect(courseContentFacade.listModules).toHaveBeenCalledTimes(2);
  });

  it("inscription en attente ou refusée : zéros sans lire le programme", async () => {
    const { useCase, progressRepository, courseContentFacade } = build([]);
    const result = await useCase.execute([
      buildEnrollment({ id: "e1", status: EnrollmentStatus.PENDING_PAYMENT }),
      buildEnrollment({ id: "e2", status: EnrollmentStatus.REFUSED }),
    ]);
    expect(progressRepository.listActivityByEnrollments).toHaveBeenCalledWith([]);
    expect(courseContentFacade.listModules).not.toHaveBeenCalled();
    expect(result.get("e1")).toEqual({ progressPercent: 0, completedLessons: 0, totalLessons: 0, lastLessonId: null, lastAccessedAt: null });
    expect(result.get("e2")?.totalLessons).toBe(0);
  });

  it("liste vide", async () => {
    const { useCase } = build([]);
    expect((await useCase.execute([])).size).toBe(0);
  });
});
