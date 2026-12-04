import type { EnrollmentRepositoryPort } from "../domain/enrollment.repository.port";

import { ListEnrollmentsUseCase } from "./list-enrollments.use-case";

describe("ListEnrollmentsUseCase.countStudentsByCourses", () => {
  it("délègue au dépôt (requête groupée)", async () => {
    const counts = new Map([["c1", 4]]);
    const repository = { countStudentsByCourses: jest.fn().mockResolvedValue(counts) } as unknown as EnrollmentRepositoryPort;
    const useCase = new ListEnrollmentsUseCase(repository);
    expect(await useCase.countStudentsByCourses(["c1", "c2"])).toBe(counts);
    expect(repository.countStudentsByCourses).toHaveBeenCalledWith(["c1", "c2"]);
  });
});
