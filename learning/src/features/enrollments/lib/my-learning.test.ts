import { describe, expect, it } from "vitest";

import type { Enrollment } from "../schemas/enrollment.schema";

import { applyLearningQuery, cardAction, cardHref, parseFilter, parseSort, latestInProgress, progressOf, resumeLessonHref } from "./my-learning";

const mk = (id: string, status: Enrollment["status"], courseTitle: string): Enrollment => ({ id, courseId: `c-${id}`, status, courseTitle });
const list = [
  mk("1", "ACTIVE", "Écologie urbaine"),
  mk("2", "COMPLETED", "Algèbre"),
  mk("3", "ACTIVE", "Biologie"),
  mk("4", "PENDING_PAYMENT", "Chimie"),
];
const progress = new Map([["1", 40]]);
const base = { q: "", filter: "all", sort: "default" } as const;

describe("applyLearningQuery", () => {
  it("cherche sans tenir compte des accents ni de la casse", () => {
    expect(applyLearningQuery(list, { ...base, q: "ecologie" }, progress).map((e) => e.id)).toEqual(["1"]);
  });
  it("filtre par progression et statut", () => {
    expect(applyLearningQuery(list, { ...base, filter: "inProgress" }, progress).map((e) => e.id)).toEqual(["1"]);
    expect(applyLearningQuery(list, { ...base, filter: "notStarted" }, progress).map((e) => e.id)).toEqual(["3"]);
    expect(applyLearningQuery(list, { ...base, filter: "completed" }, progress).map((e) => e.id)).toEqual(["2"]);
    expect(applyLearningQuery(list, { ...base, filter: "pending" }, progress).map((e) => e.id)).toEqual(["4"]);
  });
  it("trie par titre et par progression", () => {
    expect(applyLearningQuery(list, { ...base, sort: "title" }, progress, "fr").map((e) => e.id)).toEqual(["2", "3", "4", "1"]);
    expect(applyLearningQuery(list, { ...base, sort: "progress" }, progress).map((e) => e.id)).toEqual(["2", "1", "3", "4"]);
  });
});

describe("helpers", () => {
  it("normalise les paramètres d'URL", () => {
    expect(parseFilter("completed")).toBe("completed");
    expect(parseFilter("x")).toBe("all");
    expect(parseSort(null)).toBe("default");
  });
  it("choisit l'action et le lien", () => {
    expect(cardAction(list[0]!, 40)).toBe("continue");
    expect(cardAction(list[2]!, null)).toBe("start");
    expect(cardAction(list[1]!, 100)).toBe("review");
    expect(cardAction(list[3]!, null)).toBe("open");
    expect(cardHref(list[0]!)).toBe("/my-learning/1/learn");
    expect(cardHref(list[3]!)).toBe("/my-learning/4");
  });
});

describe("dernier accès, reprise et progression", () => {
  const withAccess = (id: string, lastAccessedAt?: string, lastLessonId?: string): Enrollment => ({
    ...mk(id, "ACTIVE", `Cours ${id}`),
    lastAccessedAt,
    lastLessonId,
  });
  it("trie par dernier accès décroissant, jamais consulté en dernier", () => {
    const items = [withAccess("a"), withAccess("b", "2026-01-01T00:00:00Z"), withAccess("c", "2026-03-01T00:00:00Z")];
    expect(applyLearningQuery(items, { ...base, sort: "lastAccessed" }, new Map()).map((e) => e.id)).toEqual(["c", "b", "a"]);
    expect(parseSort("lastAccessed")).toBe("lastAccessed");
  });
  it("reprend à la dernière leçon quand elle est connue", () => {
    const e = withAccess("a", undefined, "l-9");
    expect(resumeLessonHref(e)).toBe("/my-learning/a/learn/l-9");
    expect(cardHref(e)).toBe("/my-learning/a/learn/l-9");
    expect(resumeLessonHref(withAccess("b"))).toBeNull();
    expect(cardHref(withAccess("b"))).toBe("/my-learning/b/learn");
    expect(resumeLessonHref({ ...mk("p", "PENDING_PAYMENT", "x"), lastLessonId: "l" })).toBeNull();
  });
  it("préfère la progression de l'inscription à celle du tableau de bord", () => {
    const e = { ...mk("1", "ACTIVE", "x"), progressPercent: 55 };
    expect(progressOf(e, new Map([["1", 10]]))).toBe(55);
    expect(progressOf(mk("1", "ACTIVE", "x"), new Map([["1", 10]]))).toBe(10);
  });
});

describe("latestInProgress", () => {
  it("choisit le cours consulté en dernier, sinon le premier", () => {
    const items = [{ enrollmentId: "a" }, { enrollmentId: "b" }];
    const e = (id: string, at?: string): Enrollment => ({ ...mk(id, "ACTIVE", id), lastAccessedAt: at });
    expect(latestInProgress(items, [e("a", "2026-01-01T00:00:00Z"), e("b", "2026-02-01T00:00:00Z")])?.enrollmentId).toBe("b");
    expect(latestInProgress(items, undefined)?.enrollmentId).toBe("a");
    expect(latestInProgress([], [])).toBeUndefined();
  });
});
