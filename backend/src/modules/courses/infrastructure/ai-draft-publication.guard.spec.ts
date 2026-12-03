import { AiDraftPublicationGuard } from "./ai-draft-publication.guard";

describe("AiDraftPublicationGuard", () => {
  const prisma = { module: { count: jest.fn() }, exam: { count: jest.fn() } };
  const guard = new AiDraftPublicationGuard(prisma as never);

  beforeEach(() => jest.resetAllMocks());

  it("additionne modules et examen IA non relus, bornés au cours", async () => {
    prisma.module.count.mockResolvedValue(3);
    prisma.exam.count.mockResolvedValue(1);
    await expect(guard.countUnreviewedAiContent("c1")).resolves.toBe(4);
    const pending = { not: null };
    expect(prisma.module.count).toHaveBeenCalledWith({
      where: {
        courseId: "c1",
        OR: [{ aiDraftAt: pending }, { lessons: { some: { aiDraftAt: pending } } }, { quiz: { is: { aiDraftAt: pending } } }],
      },
    });
    expect(prisma.exam.count).toHaveBeenCalledWith({ where: { courseId: "c1", aiDraftAt: pending } });
  });

  it("renvoie 0 sans contenu IA à relire", async () => {
    prisma.module.count.mockResolvedValue(0);
    prisma.exam.count.mockResolvedValue(0);
    await expect(guard.countUnreviewedAiContent("c1")).resolves.toBe(0);
  });
});
