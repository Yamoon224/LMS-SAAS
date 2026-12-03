import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import type { ExamAttemptsQueryUseCase } from "../application/exam-attempts-query.use-case";

import { BusinessAssessmentAttemptsController } from "./business-assessment-attempts.controller";
import type { AttemptsQueryDto } from "./dto/attempts-query.dto";

describe("BusinessAssessmentAttemptsController", () => {
  const useCase = { search: jest.fn(), exportCsv: jest.fn(), detail: jest.fn() };
  const controller = new BusinessAssessmentAttemptsController(useCase as unknown as ExamAttemptsQueryUseCase);
  const query = { learner: "bob", status: "PASSED", from: "2026-01-01", to: "2026-02-01", page: 2, pageSize: 10 } as unknown as AttemptsQueryDto;

  beforeEach(() => jest.resetAllMocks());

  it.each(["list", "exportCsv", "detail"] as const)("la route %s exige courses.manage", (method) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessAssessmentAttemptsController.prototype[method])).toEqual(["courses.manage"]);
  });

  it("list délègue avec tenant, filtres et pagination", async () => {
    useCase.search.mockResolvedValue({ items: [], total: 0 });
    const result = await controller.list("t1", "e1", query);
    expect(useCase.search).toHaveBeenCalledWith(
      "e1",
      "t1",
      { learner: "bob", status: "PASSED", from: "2026-01-01", to: "2026-02-01" },
      2,
      10,
    );
    expect(result).toEqual({ items: [], total: 0 });
  });

  it("exportCsv renvoie le CSV et pose Content-Disposition", async () => {
    useCase.exportCsv.mockResolvedValue("a;b");
    const response = { setHeader: jest.fn() };
    const csv = await controller.exportCsv("t1", "e1", query, response as never);
    expect(csv).toBe("a;b");
    expect(useCase.exportCsv).toHaveBeenCalledWith("e1", "t1", expect.objectContaining({ learner: "bob" }));
    expect(response.setHeader).toHaveBeenCalledWith("Content-Disposition", 'attachment; filename="tentatives-examen.csv"');
  });

  it("exportCsv ne pose pas l'en-tête si le use case échoue", async () => {
    useCase.exportCsv.mockRejectedValue(new NotFoundDomainError("x"));
    const response = { setHeader: jest.fn() };
    await expect(controller.exportCsv("t1", "e1", query, response as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(response.setHeader).not.toHaveBeenCalled();
  });

  it("detail délègue avec examId, attemptId, tenant", async () => {
    useCase.detail.mockResolvedValue({ id: "a1" });
    await expect(controller.detail("t1", "e1", "a1")).resolves.toEqual({ id: "a1" });
    expect(useCase.detail).toHaveBeenCalledWith("e1", "a1", "t1");
  });
});
