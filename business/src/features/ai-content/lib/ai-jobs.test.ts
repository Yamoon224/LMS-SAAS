import { describe, expect, it, vi } from "vitest";

import type { AiJob } from "../schemas/ai-content.schema";

import {
  courseSteps,
  createdModulesCount,
  isFinalJob,
  jobErrorMessage,
  jobPercent,
  jobProgressLabel,
  pollJob,
} from "./ai-jobs";

function job(patch: Partial<AiJob> = {}): AiJob {
  return {
    id: "j1",
    type: "course",
    status: "RUNNING",
    progress: 0,
    total: 3,
    stepLabel: null,
    result: null,
    errorCode: null,
    errorMessage: null,
    ...patch,
  };
}

describe("isFinalJob", () => {
  it("n'est final que réussie ou en échec", () => {
    expect(isFinalJob(job({ status: "QUEUED" }))).toBe(false);
    expect(isFinalJob(job({ status: "RUNNING" }))).toBe(false);
    expect(isFinalJob(job({ status: "DONE" }))).toBe(true);
    expect(isFinalJob(job({ status: "FAILED" }))).toBe(true);
  });
});

describe("jobErrorMessage", () => {
  it("traduit les codes métier et garde le message du serveur sinon", () => {
    expect(jobErrorMessage({ errorCode: "CREDITS_INSUFFISANTS", errorMessage: "x" })).toContain(
      "Crédits IA insuffisants",
    );
    expect(jobErrorMessage({ errorCode: "INCONNU", errorMessage: "Détail serveur" })).toBe(
      "Détail serveur",
    );
    expect(jobErrorMessage({ errorCode: null, errorMessage: null })).toBe(
      "La génération a échoué.",
    );
  });
});

describe("createdModulesCount", () => {
  it("lit le résultat partiel, sinon la progression d'une tâche réussie", () => {
    expect(createdModulesCount(job({ result: { modules: [{}, {}] } }))).toBe(2);
    expect(createdModulesCount(job({ status: "DONE", progress: 3 }))).toBe(3);
    expect(createdModulesCount(job({ status: "RUNNING", progress: 2 }))).toBe(0);
  });
});

describe("courseSteps", () => {
  it("marque terminés, en cours puis en attente les modules d'une tâche qui tourne", () => {
    const steps = courseSteps({
      modulesCount: 3,
      doneBefore: 0,
      job: job({ result: { modules: [{}] } }),
      exam: { status: "pending" },
    });
    expect(steps.map((step) => `${step.id}:${step.status}`)).toEqual([
      "module-0:done",
      "module-1:running",
      "module-2:pending",
      "exam:pending",
    ]);
  });

  it("place l'erreur sur le module qui a échoué et garde les précédents terminés", () => {
    const steps = courseSteps({
      modulesCount: 3,
      doneBefore: 0,
      job: job({ status: "FAILED", errorCode: "IA_LIMITE_ATTEINTE", result: { modules: [{}] } }),
      exam: null,
    });
    expect(steps[0]?.status).toBe("done");
    expect(steps[1]).toMatchObject({ status: "error" });
    expect(steps[1]?.error).toContain("Trop de générations");
    expect(steps[2]?.status).toBe("pending");
  });

  it("reprend après un échec : les modules déjà créés restent terminés", () => {
    const steps = courseSteps({
      modulesCount: 3,
      doneBefore: 2,
      job: job({ total: 1 }),
      exam: null,
    });
    expect(steps.map((step) => step.status)).toEqual(["done", "done", "running"]);
  });

  it("tout est terminé quand la tâche est réussie, examen compris", () => {
    const steps = courseSteps({
      modulesCount: 2,
      doneBefore: 0,
      job: job({ status: "DONE", progress: 2, total: 2, result: { modules: [{}, {}] } }),
      exam: { status: "done" },
    });
    expect(steps.every((step) => step.status === "done")).toBe(true);
  });

  it("sans tâche, tout est en attente", () => {
    const steps = courseSteps({ modulesCount: 2, doneBefore: 0, job: null, exam: null });
    expect(steps.map((step) => step.status)).toEqual(["pending", "pending"]);
  });
});

describe("progression", () => {
  it("affiche le libellé de l'étape ou l'avancement", () => {
    expect(jobProgressLabel({ stepLabel: "Module 2 sur 3 : Bases", progress: 1, total: 3 })).toBe(
      "Module 2 sur 3 : Bases",
    );
    expect(jobProgressLabel({ stepLabel: null, progress: 1, total: 3 })).toBe("1 étape(s) sur 3");
  });

  it("borne le pourcentage", () => {
    expect(jobPercent({ progress: 1, total: 3 })).toBe(33);
    expect(jobPercent({ progress: 9, total: 3 })).toBe(100);
    expect(jobPercent({ progress: 0, total: 0 })).toBe(0);
  });
});

describe("pollJob", () => {
  const sleep = vi.fn().mockResolvedValue(undefined);

  it("interroge jusqu'à l'état final et publie chaque mise à jour", async () => {
    const states = [
      job({ progress: 0 }),
      job({ progress: 1 }),
      job({ status: "DONE", progress: 3 }),
    ];
    const fetchJob = vi.fn().mockImplementation(async () => states.shift());
    const seen: number[] = [];
    const final = await pollJob(fetchJob, {
      sleep,
      onUpdate: (update) => seen.push(update.progress),
    });
    expect(final?.status).toBe("DONE");
    expect(seen).toEqual([0, 1, 3]);
    expect(fetchJob).toHaveBeenCalledTimes(3);
  });

  it("s'arrête sans erreur quand on demande l'arrêt (composant démonté)", async () => {
    const fetchJob = vi.fn().mockResolvedValue(job());
    let calls = 0;
    const final = await pollJob(fetchJob, { sleep, shouldStop: () => ++calls > 2 });
    expect(final).toBeNull();
  });

  it("tolère des erreurs réseau passagères mais abandonne si elles persistent", async () => {
    const flaky = vi
      .fn()
      .mockRejectedValueOnce(new Error("réseau"))
      .mockResolvedValue(job({ status: "DONE", progress: 3 }));
    expect((await pollJob(flaky, { sleep }))?.status).toBe("DONE");

    const broken = vi.fn().mockRejectedValue(new Error("hors ligne"));
    await expect(pollJob(broken, { sleep, maxConsecutiveErrors: 3 })).rejects.toThrow("hors ligne");
    expect(broken).toHaveBeenCalledTimes(3);
  });
});
