import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CatalogueFilters } from "./catalogue-filters";
import { createDraftCounter, draftCountPath, parseTotal } from "./draft-count";

const base: CatalogueFilters = { sort: "recent", page: 1 };

describe("draftCountPath", () => {
  it("interroge la page 1 avec une taille de 1 et les filtres du brouillon", () => {
    const path = draftCountPath({ ...base, page: 4, category: "Tech", level: ["BEGINNER"], price: "free" });
    expect(path.startsWith("/api/backend/public/courses?")).toBe(true);
    const params = new URL(path, "http://x").searchParams;
    expect(params.get("pageSize")).toBe("1");
    expect(params.get("page")).toBeNull();
    expect(params.get("category")).toBe("Tech");
    expect(params.get("level")).toBe("BEGINNER");
    expect(params.get("price")).toBe("free");
  });
});

describe("parseTotal", () => {
  it("lit un total valide et refuse le reste", () => {
    expect(parseTotal({ total: 7 })).toBe(7);
    expect(parseTotal({ total: -1 })).toBeUndefined();
    expect(parseTotal({ total: "7" })).toBeUndefined();
    expect(parseTotal(null)).toBeUndefined();
  });
});

describe("createDraftCounter", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setup(load: Parameters<typeof createDraftCounter>[0]["load"]) {
    const onResult = vi.fn();
    const onLoading = vi.fn();
    const counter = createDraftCounter({ load, onResult, onLoading, delay: 250 });
    return { counter, onResult, onLoading };
  }

  it("regroupe les changements rapides en une seule requête (anti-rebond)", async () => {
    const load = vi.fn().mockResolvedValue(5);
    const { counter, onResult, onLoading } = setup(load);
    counter.request({ ...base, category: "a" });
    vi.advanceTimersByTime(100);
    counter.request({ ...base, category: "b" });
    vi.advanceTimersByTime(249);
    expect(load).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load.mock.calls[0]![0]).toMatchObject({ category: "b" });
    await vi.runAllTimersAsync();
    expect(onResult).toHaveBeenCalledWith(5);
    expect(onLoading).toHaveBeenLastCalledWith(false);
  });

  it("annule la requête en vol et ignore sa réponse obsolète", async () => {
    const signals: AbortSignal[] = [];
    const resolvers: ((n: number) => void)[] = [];
    const load = vi.fn((_d: CatalogueFilters, signal: AbortSignal) => {
      signals.push(signal);
      return new Promise<number>((resolve) => resolvers.push(resolve));
    });
    const { counter, onResult } = setup(load);
    counter.request({ ...base, category: "a" });
    vi.advanceTimersByTime(250);
    counter.request({ ...base, category: "b" });
    expect(signals[0]!.aborted).toBe(true);
    vi.advanceTimersByTime(250);
    resolvers[0]!(1);
    resolvers[1]!(2);
    await vi.runAllTimersAsync();
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith(2);
  });

  it("signale l'erreur par undefined (repli sur le nombre courant)", async () => {
    const { counter, onResult, onLoading } = setup(vi.fn().mockRejectedValue(new Error("x")));
    counter.request(base);
    await vi.advanceTimersByTimeAsync(250);
    expect(onResult).toHaveBeenCalledWith(undefined);
    expect(onLoading).toHaveBeenLastCalledWith(false);
  });

  it("stop annule sans rien publier", async () => {
    const load = vi.fn().mockResolvedValue(3);
    const { counter, onResult, onLoading } = setup(load);
    counter.request(base);
    counter.stop();
    await vi.advanceTimersByTimeAsync(500);
    expect(load).not.toHaveBeenCalled();
    expect(onResult).not.toHaveBeenCalled();
    expect(onLoading).toHaveBeenLastCalledWith(false);
  });
});
