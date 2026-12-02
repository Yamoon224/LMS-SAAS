import { describe, expect, it, vi } from "vitest";

import { buildSteps, isFinished, pendingStepIds, runSteps } from "./generation-queue";
import type { GenerationStep } from "./generation-queue";
import { normalizePlan, removeLesson, removeModule, renameLesson, renameModule } from "./plan-edit";

const plan = [
  { title: "Module A", description: "", lessons: [{ title: "L1" }, { title: "L2" }] },
  { title: "Module B", description: "", lessons: [{ title: "L3" }] },
];

describe("plan-edit", () => {
  it("renomme et supprime sans muter le plan d'origine", () => {
    expect(renameModule(plan, 1, "Neuf")[1]?.title).toBe("Neuf");
    expect(renameLesson(plan, 0, 1, "Deux")[0]?.lessons[1]?.title).toBe("Deux");
    expect(removeModule(plan, 0)).toHaveLength(1);
    expect(removeLesson(plan, 0, 0)[0]?.lessons).toEqual([{ title: "L2" }]);
    expect(plan[0]?.title).toBe("Module A");
    expect(plan[0]?.lessons).toHaveLength(2);
  });

  it("normalizePlan retire titres vides, leçons vides et modules sans leçon", () => {
    const cleaned = normalizePlan([
      { title: "  Un  ", description: "d", lessons: [{ title: " a " }, { title: "   " }] },
      { title: "", description: "", lessons: [{ title: "x" }] },
      { title: "Sans leçon", description: "", lessons: [{ title: " " }] },
    ]);
    expect(cleaned).toEqual([{ title: "Un", description: "d", lessons: [{ title: "a" }] }]);
  });
});

describe("generation-queue", () => {
  it("construit une étape par module puis l'examen", () => {
    expect(buildSteps(2, true).map((s) => s.id)).toEqual(["module-0", "module-1", "exam"]);
    expect(buildSteps(2, false)).toHaveLength(2);
  });

  it("exécute séquentiellement dans l'ordre", async () => {
    const order: string[] = [];
    const result = await runSteps(
      buildSteps(2, true),
      async (id) => void order.push(id),
      () => undefined,
    );
    expect(order).toEqual(["module-0", "module-1", "exam"]);
    expect(isFinished(result)).toBe(true);
  });

  it("s'arrête à la première erreur puis reprend sans refaire les étapes terminées", async () => {
    const calls: string[] = [];
    let fail = true;
    const execute = vi.fn(async (id: string) => {
      calls.push(id);
      if (id === "module-1" && fail) throw new Error("boom");
    });
    const first = await runSteps(buildSteps(3, true), execute, () => undefined);
    expect(first.map((s) => s.status)).toEqual(["done", "error", "pending", "pending"]);
    expect(first[1]?.error).toBe("boom");
    expect(calls).toEqual(["module-0", "module-1"]);

    fail = false;
    const second = await runSteps(first, execute, () => undefined);
    expect(calls).toEqual(["module-0", "module-1", "module-1", "module-2", "exam"]);
    expect(isFinished(second)).toBe(true);
  });

  it("respecte l'arrêt demandé et signale chaque changement d'état", async () => {
    const seen: GenerationStep[][] = [];
    let stop = false;
    const result = await runSteps(
      buildSteps(3, false),
      async () => {
        stop = true;
      },
      (steps) => seen.push(steps),
      () => stop,
    );
    expect(pendingStepIds(result)).toEqual(["module-1", "module-2"]);
    expect(seen.length).toBeGreaterThan(2);
  });
});
