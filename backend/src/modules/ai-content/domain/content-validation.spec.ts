import { AiInvalidResponseError } from "./ai-content.errors";
import {
  countWords,
  extractJson,
  parseModuleContent,
  parseOutline,
  parseQuestions,
  toLessonHtml,
} from "./content-validation";

const WORDS = Array.from({ length: 60 }, (_, i) => `mot${i}`).join(" ");
const single = (overrides: Record<string, unknown> = {}) => ({
  type: "SINGLE_CHOICE",
  statement: "Quelle est la bonne réponse ?",
  explanation: "Parce que.",
  options: [
    { label: "A", isCorrect: true },
    { label: "B", isCorrect: false },
    { label: "C", isCorrect: false },
    { label: "D", isCorrect: false },
  ],
  ...overrides,
});

describe("extractJson", () => {
  it("lit un JSON brut, un bloc ```json et un JSON entouré de texte", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
    expect(extractJson('Voici :\n```json\n{"a":2}\n```\nFin')).toEqual({ a: 2 });
    expect(extractJson('Réponse : {"a":3} merci')).toEqual({ a: 3 });
  });

  it("rejette l'absence de JSON, un JSON tronqué ou illisible", () => {
    expect(() => extractJson("rien")).toThrow(AiInvalidResponseError);
    expect(() => extractJson('{"a": [1, 2')).toThrow(AiInvalidResponseError);
    expect(() => extractJson("{a: 1}")).toThrow(AiInvalidResponseError);
  });
});

describe("toLessonHtml", () => {
  it("ne garde que les balises autorisées, sans attribut ni script", () => {
    const html = toLessonHtml(
      `<h3 class="x">Titre</h3><p onclick="x()">${WORDS}</p><script>alert(1)</script><img src="http://x/a.png"><table><tr><td>t</td></tr></table>`,
      "html",
    );
    expect(html).toContain("<h3>Titre</h3>");
    expect(html).not.toMatch(/script|onclick|<img|<table|class=/);
  });

  it("remplace le tiret cadratin et refuse un contenu trop court", () => {
    expect(toLessonHtml(`<p>${WORDS} a — b</p>`, "html")).not.toContain("—");
    expect(() => toLessonHtml("<p>court</p>", "html")).toThrow(AiInvalidResponseError);
    expect(() => toLessonHtml(42, "html")).toThrow(AiInvalidResponseError);
  });

  it("compte les mots hors balises", () => {
    expect(countWords("<p>un deux</p><ul><li>trois</li></ul>")).toBe(3);
  });
});

describe("parseOutline", () => {
  const outline = (
    modules: unknown[] = [{ title: "M1", description: "d", lessons: [{ title: "L1" }, "L2"] }],
  ) => ({
    subtitle: "Sous-titre",
    description: "Description",
    category: "Soft skills",
    level: "beginner",
    estimatedDurationMinutes: 180.4,
    modules,
  });

  it("valide le plan, accepte des leçons en texte simple et borne la durée", () => {
    const result = parseOutline(outline(), { modulesCount: 3, lessonsPerModule: 3 });
    expect(result.modules[0]?.lessons).toEqual([{ title: "L1" }, { title: "L2" }]);
    expect(result.estimatedDurationMinutes).toBe(180);
    expect(
      parseOutline(
        { ...outline(), estimatedDurationMinutes: 99999 },
        { modulesCount: 3, lessonsPerModule: 3 },
      ).estimatedDurationMinutes,
    ).toBe(6000);
  });

  it("tronque au nombre de modules demandé", () => {
    const many = Array.from({ length: 5 }, (_, i) => ({
      title: `M${i}`,
      description: "d",
      lessons: [{ title: "L" }],
    }));
    expect(
      parseOutline(outline(many), { modulesCount: 2, lessonsPerModule: 3 }).modules,
    ).toHaveLength(2);
  });

  it("rejette un niveau inconnu ou un plan sans module", () => {
    expect(() =>
      parseOutline({ ...outline(), level: "expert" }, { modulesCount: 3, lessonsPerModule: 3 }),
    ).toThrow(AiInvalidResponseError);
    expect(() => parseOutline(outline([]), { modulesCount: 3, lessonsPerModule: 3 })).toThrow(
      AiInvalidResponseError,
    );
    expect(() => parseOutline("x", { modulesCount: 3, lessonsPerModule: 3 })).toThrow(
      AiInvalidResponseError,
    );
  });
});

describe("parseQuestions", () => {
  it("valide, échappe l'énoncé en HTML et conserve l'explication", () => {
    const [question] = parseQuestions([single({ statement: "a < b & c ?" })], { min: 1, max: 5 });
    expect(question?.statementHtml).toBe("<p>a &lt; b &amp; c ?</p>");
    expect(question?.explanation).toBe("Parce que.");
  });

  it("exige une seule bonne réponse hors choix multiple, au moins une sinon", () => {
    const two = single({
      options: [
        { label: "A", isCorrect: true },
        { label: "B", isCorrect: true },
      ],
    });
    expect(() => parseQuestions([two], { min: 1, max: 5 })).toThrow(AiInvalidResponseError);
    expect(parseQuestions([{ ...two, type: "MULTIPLE_CHOICE" }], { min: 1, max: 5 })).toHaveLength(
      1,
    );
    const none = single({
      options: [
        { label: "A", isCorrect: false },
        { label: "B", isCorrect: false },
      ],
    });
    expect(() =>
      parseQuestions([{ ...none, type: "MULTIPLE_CHOICE" }], { min: 1, max: 5 }),
    ).toThrow(AiInvalidResponseError);
  });

  it("impose deux options au vrai/faux, des options distinctes et un type connu", () => {
    const vf = (options: unknown[]) => single({ type: "TRUE_FALSE", options });
    expect(() =>
      parseQuestions(
        [
          vf([
            { label: "Vrai", isCorrect: true },
            { label: "Faux", isCorrect: false },
            { label: "Peut-être", isCorrect: false },
          ]),
        ],
        { min: 1, max: 5 },
      ),
    ).toThrow(AiInvalidResponseError);
    expect(() =>
      parseQuestions(
        [
          single({
            options: [
              { label: "A", isCorrect: true },
              { label: "a", isCorrect: false },
            ],
          }),
        ],
        { min: 1, max: 5 },
      ),
    ).toThrow(AiInvalidResponseError);
    expect(() => parseQuestions([single({ type: "ESSAY" })], { min: 1, max: 5 })).toThrow(
      AiInvalidResponseError,
    );
  });

  it("refuse un isCorrect non booléen, trop peu de questions, et tronque au maximum", () => {
    expect(() =>
      parseQuestions(
        [
          single({
            options: [
              { label: "A", isCorrect: "oui" },
              { label: "B", isCorrect: false },
            ],
          }),
        ],
        { min: 1, max: 5 },
      ),
    ).toThrow(AiInvalidResponseError);
    expect(() => parseQuestions([single()], { min: 2, max: 5 })).toThrow(AiInvalidResponseError);
    expect(parseQuestions([single(), single(), single()], { min: 1, max: 2 })).toHaveLength(2);
  });
});

describe("parseModuleContent", () => {
  const lesson = { html: `<p>${WORDS}</p>` };
  const raw = {
    lessons: [lesson, lesson],
    resources: { html: `<ul><li>${WORDS.split(" ").slice(0, 30).join(" ")}</li></ul>` },
    quiz: [single(), single(), single(), single()],
  };
  const expectations = { lessonTitles: ["L1", "L2"], withResources: true, withQuiz: true };

  it("reprend les titres demandés et ajoute la leçon de ressources non obligatoire", () => {
    const result = parseModuleContent(raw, expectations);
    expect(result.lessons.map((l) => l.title)).toEqual(["L1", "L2", "Ressources et exercices"]);
    expect(result.lessons.map((l) => l.isMandatory)).toEqual([true, true, false]);
    expect(result.quiz).toHaveLength(4);
  });

  it("ignore ressources et quiz quand ils ne sont pas demandés", () => {
    const result = parseModuleContent(
      { lessons: raw.lessons },
      { ...expectations, withResources: false, withQuiz: false },
    );
    expect(result.lessons).toHaveLength(2);
    expect(result.quiz).toEqual([]);
  });

  it("rejette un nombre de leçons différent ou des ressources absentes", () => {
    expect(() => parseModuleContent({ ...raw, lessons: [lesson] }, expectations)).toThrow(
      AiInvalidResponseError,
    );
    expect(() =>
      parseModuleContent({ lessons: raw.lessons, quiz: raw.quiz }, expectations),
    ).toThrow(AiInvalidResponseError);
  });
});
