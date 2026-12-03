import { dueReminders, HOUR_MS, DAY_MS } from "./live-session-reminders";

const START = new Date("2026-12-10T10:00:00Z");
const at = (offsetMs: number) => new Date(START.getTime() + offsetMs);
const LONG_AGO = new Date("2026-11-01T00:00:00Z");

const check = (nowOffset: number, extra: Partial<Parameters<typeof dueReminders>[0]> = {}) =>
  dueReminders({
    startAt: START,
    createdAt: LONG_AGO,
    now: at(nowOffset),
    dayBeforeSent: false,
    hourBeforeSent: false,
    ...extra,
  });

describe("dueReminders (ENT-56)", () => {
  it("rien avant la fenêtre de 24 h", () => {
    expect(check(-DAY_MS - 1)).toEqual([]);
  });

  it("J-1 pile à 24 h avant le début", () => {
    expect(check(-DAY_MS)).toEqual(["DAY_BEFORE"]);
  });

  it("J-1 pas renvoyé s'il est déjà parti", () => {
    expect(check(-5 * HOUR_MS, { dayBeforeSent: true })).toEqual([]);
  });

  it("H-1 à une heure du début, J-1 non dû à ce moment (supplanté)", () => {
    expect(check(-HOUR_MS)).toEqual(["HOUR_BEFORE"]);
    expect(check(-HOUR_MS + 1)).toEqual(["HOUR_BEFORE"]);
  });

  it("H-1 pas renvoyé s'il est déjà parti, J-1 encore possible plus tôt", () => {
    expect(check(-30 * 60_000, { hourBeforeSent: true })).toEqual([]);
    expect(check(-3 * HOUR_MS, { hourBeforeSent: true })).toEqual(["DAY_BEFORE"]);
  });

  it("rattrapage : J-1 manqué et il reste moins d'une heure, seul H-1 part", () => {
    expect(check(-40 * 60_000)).toEqual(["HOUR_BEFORE"]);
  });

  it("aucun rappel une fois la session commencée", () => {
    expect(check(0)).toEqual([]);
    expect(check(10 * 60_000)).toEqual([]);
  });

  it("une session planifiée moins de 24 h à l'avance n'envoie pas de J-1 avec son invitation", () => {
    expect(check(-5 * HOUR_MS, { createdAt: at(-6 * HOUR_MS) })).toEqual([]);
    // mais H-1 reste dû si elle existait déjà une heure avant
    expect(check(-30 * 60_000, { createdAt: at(-6 * HOUR_MS) })).toEqual(["HOUR_BEFORE"]);
  });

  it("une session planifiée moins d'une heure à l'avance n'envoie aucun rappel", () => {
    expect(check(-20 * 60_000, { createdAt: at(-30 * 60_000) })).toEqual([]);
  });
});
