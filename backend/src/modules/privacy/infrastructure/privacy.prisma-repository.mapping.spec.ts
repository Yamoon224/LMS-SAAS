import { PrivacyPrismaRepository } from "./privacy.prisma-repository";

const d = (s: string) => new Date(s);

function build(overrides: { user?: unknown; enrollments?: unknown[]; acceptances?: unknown[]; attendances?: unknown[]; notifications?: unknown[] } = {}) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue(
        "user" in overrides
          ? overrides.user
          : {
              id: "u1", email: "e", firstName: "A", lastName: "B", phone: "1", locale: "fr", status: "ACTIVE",
              createdAt: d("2025-01-01"), lastLoginAt: d("2025-06-01"), emailVerifiedAt: d("2025-01-02"),
            },
      ),
      findMany: jest.fn(),
    },
    enrollment: { findMany: jest.fn().mockResolvedValue(overrides.enrollments ?? []) },
    legalAcceptance: { findMany: jest.fn().mockResolvedValue(overrides.acceptances ?? []) },
    attendance: { findMany: jest.fn().mockResolvedValue(overrides.attendances ?? []) },
    notification: { findMany: jest.fn().mockResolvedValue(overrides.notifications ?? []), deleteMany: jest.fn() },
    payment: { count: jest.fn() },
    refund: { count: jest.fn() },
  };
  return { prisma, repo: new PrivacyPrismaRepository(prisma as never) };
}

const enrollment = {
  id: "en1",
  status: "COMPLETED",
  pricePaid: 100,
  currency: "XOF",
  paymentMethod: "CARD",
  startedAt: d("2025-02-01"),
  expiresAt: null,
  completedAt: d("2025-03-01"),
  createdAt: d("2025-01-15"),
  course: { title: "Cours" },
  progress: [{ state: "DONE", watchedPercent: 100, opened: true, startedAt: d("2025-02-02"), completedAt: null, lesson: { title: "L1" } }],
  attempts: [
    { quizId: "q1", status: "SUBMITTED", scorePercent: 80, answers: [1], startedAt: d("2025-02-03"), submittedAt: d("2025-02-04") },
    { quizId: null, status: "STARTED", scorePercent: null, answers: null, startedAt: d("2025-02-05"), submittedAt: null },
  ],
  certificate: {
    number: "C-1", status: "ISSUED", courseTitleSnapshot: "Cours", learnerNameSnapshot: "A B", scorePercent: 90,
    issuedAt: d("2025-03-02"), revokedAt: null,
  },
  payment: {
    enrollmentId: "en1", amount: 100, currency: "XOF", method: "CARD", status: "SUCCEEDED", providerReference: "ref",
    createdAt: d("2025-01-16"),
    refunds: [{ amount: 10, reason: "x", status: "REQUESTED", requestedAt: d("2025-04-01"), resolvedAt: d("2025-04-02") }],
  },
};
const bare = { ...enrollment, id: "en2", certificate: null, payment: null, progress: [], attempts: [] };

describe("PrivacyPrismaRepository.findAccount", () => {
  it("selectionne le compte du demandeur", async () => {
    const { prisma, repo } = build({ user: { id: "u1", tenantId: "t1", type: "LEARNER", passwordHash: "h", anonymizedAt: null } });
    await expect(repo.findAccount("u1")).resolves.toMatchObject({ id: "u1", type: "LEARNER" });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: "u1" },
      select: { id: true, tenantId: true, type: true, passwordHash: true, anonymizedAt: true },
    });
  });
});

describe("PrivacyPrismaRepository.collectLearnerData", () => {
  it("renvoie null pour un utilisateur inconnu sans lire le reste", async () => {
    const { prisma, repo } = build({ user: null });
    await expect(repo.collectLearnerData("zz", d("2026-01-01"))).resolves.toBeNull();
    expect(prisma.enrollment.findMany).not.toHaveBeenCalled();
  });

  it("mappe profil, inscriptions, progression, tentatives, certificats, achats et remboursements", async () => {
    const { repo } = build({
      enrollments: [enrollment, bare],
      acceptances: [{ acceptedAt: d("2025-01-03"), document: { type: "CGU", version: "1", title: "T" } }],
      attendances: [{ attended: true, joinedAt: d("2025-05-01"), leftAt: null, liveSession: { title: "Live" } }],
      notifications: [{ channel: "EMAIL", templateKey: "k", status: "SENT", createdAt: d("2025-01-04"), sentAt: d("2025-01-04"), readAt: null }],
    });
    const out = await repo.collectLearnerData("u1", d("2026-01-01T00:00:00Z"));
    expect(out?.exportedAt).toBe("2026-01-01T00:00:00.000Z");
    expect(out?.profile).toMatchObject({ id: "u1", createdAt: "2025-01-01T00:00:00.000Z", lastLoginAt: "2025-06-01T00:00:00.000Z" });
    expect(out?.enrollments).toHaveLength(2);
    expect(out?.enrollments[0]).toMatchObject({ id: "en1", courseTitle: "Cours", expiresAt: null, completedAt: "2025-03-01T00:00:00.000Z" });
    expect(out?.progress).toEqual([
      { enrollmentId: "en1", lessonTitle: "L1", state: "DONE", watchedPercent: 100, opened: true, startedAt: "2025-02-02T00:00:00.000Z", completedAt: null },
    ]);
    expect(out?.assessmentAttempts.map((a) => a.kind)).toEqual(["QUIZ", "EXAM"]);
    expect(out?.assessmentAttempts[1]!.submittedAt).toBeNull();
    expect(out?.certificates).toEqual([
      { number: "C-1", status: "ISSUED", courseTitle: "Cours", holderName: "A B", scorePercent: 90, issuedAt: "2025-03-02T00:00:00.000Z", revokedAt: null },
    ]);
    expect(out?.purchases).toHaveLength(1);
    expect(out?.purchases[0]).toMatchObject({ reference: "ref", refunds: [{ amount: 10, resolvedAt: "2025-04-02T00:00:00.000Z" }] });
    expect(out?.legalAcceptances[0]).toEqual({ documentType: "CGU", version: "1", title: "T", acceptedAt: "2025-01-03T00:00:00.000Z" });
    expect(out?.liveSessionAttendances[0]).toEqual({ liveSessionTitle: "Live", attended: true, joinedAt: "2025-05-01T00:00:00.000Z", leftAt: null });
    expect(out?.notifications[0]).toMatchObject({ channel: "EMAIL", readAt: null, sentAt: "2025-01-04T00:00:00.000Z" });
  });
});

describe("PrivacyPrismaRepository.findDeletionBlockers", () => {
  it("compte les paiements en attente et remboursements ouverts du demandeur", async () => {
    const { prisma, repo } = build();
    prisma.payment.count.mockResolvedValue(2);
    prisma.refund.count.mockResolvedValue(1);
    await expect(repo.findDeletionBlockers("u1")).resolves.toEqual({ pendingPayments: 2, openRefunds: 1 });
    expect(prisma.payment.count).toHaveBeenCalledWith({ where: { status: "PENDING", enrollment: { userId: "u1" } } });
    expect(prisma.refund.count).toHaveBeenCalledWith({
      where: { status: { in: ["REQUESTED", "ACCEPTED"] }, payment: { enrollment: { userId: "u1" } } },
    });
  });
});

describe("PrivacyPrismaRepository purge helpers", () => {
  it("deleteReadNotificationsBefore ne supprime que les notifications lues avant la date", async () => {
    const { prisma, repo } = build();
    prisma.notification.deleteMany.mockResolvedValue({ count: 4 });
    const cutoff = d("2025-01-01");
    await expect(repo.deleteReadNotificationsBefore(cutoff)).resolves.toBe(4);
    expect(prisma.notification.deleteMany).toHaveBeenCalledWith({ where: { readAt: { lt: cutoff } } });
  });

  it("listInactiveLearnerIds exclut anonymises, actifs recents, tries du plus ancien et bornes", async () => {
    const { prisma, repo } = build();
    prisma.user.findMany.mockResolvedValue([{ id: "a" }, { id: "b" }]);
    const cutoff = d("2024-01-01");
    await expect(repo.listInactiveLearnerIds(cutoff, 50)).resolves.toEqual(["a", "b"]);
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: {
        type: "LEARNER",
        anonymizedAt: null,
        createdAt: { lt: cutoff },
        OR: [{ lastLoginAt: null }, { lastLoginAt: { lt: cutoff } }],
        refreshTokens: { none: { createdAt: { gte: cutoff } } },
        enrollments: { none: { updatedAt: { gte: cutoff } } },
      },
      orderBy: { createdAt: "asc" },
      take: 50,
      select: { id: true },
    });
  });
});
