import { AttemptGrantPrismaRepository } from "./attempt-grant.prisma-repository";

describe("AttemptGrantPrismaRepository", () => {
  const attemptGrant = { create: jest.fn(), aggregate: jest.fn() };
  const enrollment = { findUnique: jest.fn() };
  const repository = new AttemptGrantPrismaRepository({ attemptGrant, enrollment } as never);

  beforeEach(() => jest.resetAllMocks());

  it("grant enregistre l'octroi avec l'auteur", async () => {
    await repository.grant({ enrollmentId: "en1", quizId: "qz1", examId: null, extraAttempts: 2, grantedByUserId: "u1" } as never);
    expect(attemptGrant.create).toHaveBeenCalledWith({
      data: { enrollmentId: "en1", quizId: "qz1", examId: null, extraAttempts: 2, grantedByUserId: "u1" },
    });
  });

  it("findEnrollmentCourseId renvoie le cours ou null", async () => {
    enrollment.findUnique.mockResolvedValueOnce({ courseId: "c1" }).mockResolvedValueOnce(null);
    await expect(repository.findEnrollmentCourseId("en1")).resolves.toBe("c1");
    expect(enrollment.findUnique).toHaveBeenCalledWith({ where: { id: "en1" }, select: { courseId: true } });
    await expect(repository.findEnrollmentCourseId("zz")).resolves.toBeNull();
  });

  it("totalGrantedForQuiz somme les tentatives, 0 si aucune", async () => {
    attemptGrant.aggregate.mockResolvedValueOnce({ _sum: { extraAttempts: 4 } }).mockResolvedValueOnce({ _sum: { extraAttempts: null } });
    await expect(repository.totalGrantedForQuiz("en1", "qz1")).resolves.toBe(4);
    expect(attemptGrant.aggregate).toHaveBeenCalledWith({ where: { enrollmentId: "en1", quizId: "qz1" }, _sum: { extraAttempts: true } });
    await expect(repository.totalGrantedForQuiz("en1", "qz1")).resolves.toBe(0);
  });

  it("totalGrantedForExam somme les tentatives, 0 si aucune", async () => {
    attemptGrant.aggregate.mockResolvedValueOnce({ _sum: { extraAttempts: 1 } }).mockResolvedValueOnce({ _sum: { extraAttempts: null } });
    await expect(repository.totalGrantedForExam("en1", "ex1")).resolves.toBe(1);
    expect(attemptGrant.aggregate).toHaveBeenCalledWith({ where: { enrollmentId: "en1", examId: "ex1" }, _sum: { extraAttempts: true } });
    await expect(repository.totalGrantedForExam("en1", "ex1")).resolves.toBe(0);
  });
});
