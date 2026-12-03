import { AiRateLimitedError } from "./ai-content.errors";
import type { AiSettings } from "./ai-settings";

export const AI_RATE_LIMITER = Symbol("AI_RATE_LIMITER");

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

interface Counter {
  windowStart: number;
  count: number;
}

type Limits = AiSettings["limits"];

/**
 * Limiteur à fenêtres fixes (minute et jour UTC) par entreprise et par utilisateur. L'état est en mémoire du
 * processus : avec plusieurs instances, la limite effective est multipliée par leur nombre (voir le compte rendu).
 * Une demande refusée ne consomme rien ; une demande acceptée consomme sur les quatre compteurs.
 */
export class AiRateLimiter {
  private readonly counters = new Map<string, Counter>();

  constructor(private readonly now: () => number = Date.now) {}

  /** Lève AiRateLimitedError (avec le délai avant la prochaine fenêtre) si une limite est atteinte. */
  consume(tenantId: string, userId: string, limits: Limits): void {
    const now = this.now();
    const checks = [
      {
        scope: "tenant",
        window: "minute",
        key: `t:${tenantId}:m`,
        size: MINUTE_MS,
        max: limits.tenantPerMinute,
      },
      {
        scope: "user",
        window: "minute",
        key: `u:${userId}:m`,
        size: MINUTE_MS,
        max: limits.userPerMinute,
      },
      {
        scope: "tenant",
        window: "day",
        key: `t:${tenantId}:d`,
        size: DAY_MS,
        max: limits.tenantPerDay,
      },
      { scope: "user", window: "day", key: `u:${userId}:d`, size: DAY_MS, max: limits.userPerDay },
    ] as const;

    this.prune(now);
    for (const check of checks) {
      const counter = this.current(check.key, check.size, now);
      if (counter.count >= check.max) {
        const retryAfter = Math.max(1, Math.ceil((counter.windowStart + check.size - now) / 1000));
        throw new AiRateLimitedError(check.scope, check.window, retryAfter);
      }
    }
    for (const check of checks) this.current(check.key, check.size, now).count += 1;
  }

  private current(key: string, size: number, now: number): Counter {
    const windowStart = Math.floor(now / size) * size;
    const existing = this.counters.get(key);
    if (existing && existing.windowStart === windowStart) return existing;
    const fresh = { windowStart, count: 0 };
    this.counters.set(key, fresh);
    return fresh;
  }

  /** Évite la croissance sans borne : les fenêtres de plus d'un jour sont oubliées. */
  private prune(now: number): void {
    if (this.counters.size < 5000) return;
    for (const [key, counter] of this.counters) {
      if (now - counter.windowStart > 2 * DAY_MS) this.counters.delete(key);
    }
  }
}
