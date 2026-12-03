import { AiRateLimitedError } from "./ai-content.errors";
import { AiRateLimiter } from "./ai-rate-limiter";

const limits = { tenantPerMinute: 3, tenantPerDay: 5, userPerMinute: 2, userPerDay: 4 };
// 2023-11-14T22:13:20Z : à 40 s de la fin de la minute, à environ 1 h 46 de la fin du jour UTC.
const START = 1_700_000_000_000;

function setup() {
  const clock = { now: START };
  return { clock, limiter: new AiRateLimiter(() => clock.now) };
}

function catchError(fn: () => void): AiRateLimitedError {
  try {
    fn();
  } catch (error) {
    return error as AiRateLimitedError;
  }
  throw new Error("aucune limite levée");
}

describe("AiRateLimiter", () => {
  it("refuse au-delà de la limite par utilisateur et par minute, avec le délai restant", () => {
    const { limiter } = setup();
    limiter.consume("t1", "u1", limits);
    limiter.consume("t1", "u1", limits);
    const error = catchError(() => limiter.consume("t1", "u1", limits));
    expect(error).toBeInstanceOf(AiRateLimitedError);
    expect(error.code).toBe("IA_LIMITE_ATTEINTE");
    expect(error.scope).toBe("user");
    expect(error.window).toBe("minute");
    expect(error.retryAfterSeconds).toBe(40);
  });

  it("limite l'entreprise tous utilisateurs confondus", () => {
    const { limiter } = setup();
    limiter.consume("t1", "u1", limits);
    limiter.consume("t1", "u2", limits);
    limiter.consume("t1", "u3", limits);
    const error = catchError(() => limiter.consume("t1", "u4", limits));
    expect(error.scope).toBe("tenant");
    expect(error.window).toBe("minute");
  });

  it("ne mélange pas les entreprises", () => {
    const { limiter } = setup();
    for (let i = 0; i < 3; i++) limiter.consume("t1", `u${i}`, limits);
    expect(() => limiter.consume("t2", "ux", limits)).not.toThrow();
  });

  it("repart à zéro à la minute suivante", () => {
    const { limiter, clock } = setup();
    limiter.consume("t1", "u1", limits);
    limiter.consume("t1", "u1", limits);
    clock.now += 41_000;
    expect(() => limiter.consume("t1", "u1", limits)).not.toThrow();
  });

  it("applique le plafond journalier même quand la minute est libre", () => {
    const { limiter, clock } = setup();
    for (let i = 0; i < 4; i++) {
      limiter.consume("t1", "u1", limits);
      clock.now += 61_000; // minute suivante à chaque fois
    }
    const error = catchError(() => limiter.consume("t1", "u1", limits));
    expect(error.window).toBe("day");
    expect(error.scope).toBe("user");
    expect(error.retryAfterSeconds).toBeGreaterThan(60);
  });

  it("une demande refusée ne consomme rien", () => {
    const { limiter, clock } = setup();
    limiter.consume("t1", "u1", limits);
    limiter.consume("t1", "u1", limits);
    for (let i = 0; i < 10; i++) expect(() => limiter.consume("t1", "u1", limits)).toThrow();
    clock.now += 41_000;
    limiter.consume("t1", "u1", limits);
    limiter.consume("t1", "u1", limits);
    // Le compteur du jour n'a compté que les 4 demandes acceptées.
    clock.now += 61_000;
    expect(catchError(() => limiter.consume("t1", "u1", limits)).window).toBe("day");
  });
});
