import { describe, expect, it } from "vitest";

import type { CourseContent } from "../schemas/player.schema";

import { moduleIdForPath, moduleProgress, progressPercent } from "./outline";

const lesson = (id: string, completed: boolean) => ({ id, title: id, order: 1, resourceType: "TEXT", isMandatory: true, completed });
const content: CourseContent = {
  enrollmentId: "e",
  courseId: "c",
  progressionMode: "FREE",
  contentLocale: "",
  modules: [
    { id: "m1", title: "M1", order: 1, accessible: true, validated: false, lessons: [lesson("a", true), lesson("b", false)] },
    { id: "m2", title: "M2", order: 2, accessible: true, validated: false, lessons: [lesson("c", false)] },
  ],
};

describe("outline helpers", () => {
  it("compte la progression d'un module", () => {
    expect(moduleProgress(content.modules[0]!)).toEqual({ done: 1, total: 2 });
  });
  it("retrouve le module d'une URL", () => {
    expect(moduleIdForPath(content, "/my-learning/e/learn/c")).toBe("m2");
    expect(moduleIdForPath(content, "/my-learning/e/learn/quiz/m1")).toBe("m1");
    expect(moduleIdForPath(content, "/my-learning/e/learn/exam")).toBeUndefined();
  });
  it("calcule un pourcentage", () => {
    expect(progressPercent(1, 3)).toBe(33);
    expect(progressPercent(0, 0)).toBe(0);
  });
});
