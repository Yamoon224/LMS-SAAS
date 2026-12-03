import type { CoursesFacade } from "@modules/courses/courses.facade";
import type { LanguagesFacade } from "@modules/languages/languages.facade";
import { NotFoundDomainError } from "@shared/errors";

import type { AttemptResultView } from "../domain/attempt-result";
import {
  localizeExplanation,
  localizeQuestionView,
  pickOptionLabels,
} from "../domain/question-locale";
import type { QuestionLocaleRecord } from "../domain/question-locale";
import type { QuestionLocaleRepositoryPort } from "../domain/question-locale.repository.port";

import type { LearnerAttemptView } from "./get-learner-attempt.use-case";
import {
  LocalizeLearnerAttemptUseCase,
  UpsertQuestionLocaleUseCase,
} from "./question-locales.use-cases";

const view = {
  statementHtml: "<p>Quelle est la capitale ?</p>",
  options: [
    { id: "o1", label: "Paris" },
    { id: "o2", label: "Rome" },
  ],
};

describe("localizeQuestionView", () => {
  it("remplace l'énoncé et les libellés, en gardant les identifiants d'options", () => {
    const result = localizeQuestionView(view, {
      statementHtml: "<p>What is the capital?</p>",
      explanation: null,
      optionLabels: { o1: "Paris", o2: "Rome (Italy)" },
    });
    expect(result.statementHtml).toBe("<p>What is the capital?</p>");
    expect(result.options.map((option) => option.id)).toEqual(["o1", "o2"]);
    expect(result.options[1]?.label).toBe("Rome (Italy)");
  });

  it("retombe sur l'original champ par champ quand la traduction est vide ou partielle", () => {
    const result = localizeQuestionView(view, {
      statementHtml: "   ",
      explanation: null,
      optionLabels: { o1: "Paris (FR)" },
    });
    expect(result.statementHtml).toBe(view.statementHtml);
    expect(result.options).toEqual([
      { id: "o1", label: "Paris (FR)" },
      { id: "o2", label: "Rome" },
    ]);
  });

  it("renvoie la vue d'origine sans traduction", () => {
    expect(localizeQuestionView(view, undefined)).toBe(view);
  });
});

describe("localizeExplanation et pickOptionLabels", () => {
  it("garde l'explication d'origine si la traduction manque", () => {
    expect(localizeExplanation("Parce que", undefined)).toBe("Parce que");
    expect(
      localizeExplanation("Parce que", {
        statementHtml: null,
        explanation: "",
        optionLabels: null,
      }),
    ).toBe("Parce que");
    expect(
      localizeExplanation("Parce que", {
        statementHtml: null,
        explanation: "Because",
        optionLabels: null,
      }),
    ).toBe("Because");
  });

  it("ne retient que des identifiants d'options connus et des libellés non vides", () => {
    expect(pickOptionLabels(view.options, { o1: "Paris", inconnu: "x", o2: " " })).toEqual({
      o1: "Paris",
    });
    expect(pickOptionLabels(view.options, { inconnu: "x" })).toBeNull();
    expect(pickOptionLabels(view.options, null)).toBeNull();
  });
});

function build(
  options: { published?: string[]; enabled?: string[]; courseId?: string | null } = {},
) {
  const records: QuestionLocaleRecord[] = [
    {
      questionId: "q1",
      locale: "en",
      statementHtml: "<p>What is the capital?</p>",
      explanation: "Because it is.",
      optionLabels: { o1: "Paris", o2: "Rome" },
    },
  ];
  const repository: jest.Mocked<QuestionLocaleRepositoryPort> = {
    listTranslatableQuestions: jest.fn(),
    upsert: jest.fn().mockResolvedValue(true),
    findForQuestions: jest.fn().mockResolvedValue(records),
    findCourseIdOfAttempt: jest
      .fn()
      .mockResolvedValue(options.courseId === undefined ? "c1" : options.courseId),
  };
  const courses = {
    findById: jest.fn().mockResolvedValue({ sourceLocale: "fr" }),
    listPublishedCourseLocales: jest.fn().mockResolvedValue(options.published ?? ["en"]),
  } as unknown as jest.Mocked<CoursesFacade>;
  const languages = {
    filterEnabled: jest
      .fn()
      .mockImplementation(async (codes: string[]) =>
        codes.filter((code) => (options.enabled ?? ["en", "fr"]).includes(code)),
      ),
  } as unknown as jest.Mocked<LanguagesFacade>;
  return {
    repository,
    useCase: new LocalizeLearnerAttemptUseCase(repository, courses, languages),
    upsert: new UpsertQuestionLocaleUseCase(repository),
  };
}

const attempt: LearnerAttemptView = {
  id: "a1",
  kind: "QUIZ",
  quizId: "z1",
  examId: null,
  status: "IN_PROGRESS",
  startedAt: new Date(),
  deadline: null,
  serverNow: new Date(),
  timeElapsed: false,
  questions: [
    {
      id: "q1",
      type: "SINGLE_CHOICE",
      statementHtml: view.statementHtml,
      points: 1,
      options: view.options,
    },
  ],
  answers: [],
} as LearnerAttemptView;

describe("LocalizeLearnerAttemptUseCase", () => {
  it("sert la langue demandée quand elle est publiée et activée", async () => {
    const { useCase } = build();
    const localized = await useCase.state(attempt, "en");
    expect(localized.questions[0]?.statementHtml).toBe("<p>What is the capital?</p>");
    expect(localized.questions[0]?.options.map((option) => option.id)).toEqual(["o1", "o2"]);
  });

  it("ne touche à rien (et ne lit pas la base) quand aucune langue n'est demandée", async () => {
    const { useCase, repository } = build();
    expect(await useCase.state(attempt, undefined)).toBe(attempt);
    expect(repository.findCourseIdOfAttempt).not.toHaveBeenCalled();
  });

  it("retombe sur l'original si la langue n'est pas publiée, désactivée ou est la langue source", async () => {
    expect(await build({ published: [] }).useCase.state(attempt, "en")).toBe(attempt);
    expect(await build({ enabled: ["fr"] }).useCase.state(attempt, "en")).toBe(attempt);
    expect(await build().useCase.state(attempt, "fr")).toBe(attempt);
    expect(await build({ courseId: null }).useCase.state(attempt, "en")).toBe(attempt);
  });

  it("traduit l'explication d'un résultat détaillé et laisse les autres champs intacts", async () => {
    const { useCase } = build();
    const result: AttemptResultView = {
      attemptId: "a1",
      kind: "QUIZ",
      status: "PASSED",
      passed: true,
      scorePercent: 100,
      passingScorePercent: 60,
      submittedAt: null,
      resultsDisplay: "DETAILED",
      review: [
        {
          questionId: "q1",
          selectedOptionIds: ["o1"],
          isCorrect: true,
          correctOptionIds: ["o1"],
          explanation: "Parce que.",
        },
      ],
    } as AttemptResultView;
    const localized = await useCase.result(result, "en");
    expect(localized.review?.[0]).toMatchObject({
      isCorrect: true,
      correctOptionIds: ["o1"],
      explanation: "Because it is.",
    });
  });

  it("ne révèle pas d'explication quand le résultat n'en contient pas", async () => {
    const { useCase } = build();
    const result = {
      attemptId: "a1",
      review: [{ questionId: "q1", selectedOptionIds: [], isCorrect: false }],
    } as unknown as AttemptResultView;
    const localized = await useCase.result(result, "en");
    expect(localized.review?.[0]).not.toHaveProperty("explanation");
  });
});

describe("UpsertQuestionLocaleUseCase", () => {
  const base = {
    courseId: "c1",
    questionId: "q1",
    locale: "en",
    origin: "AI" as const,
    explanation: null,
    options: view.options,
  };

  it("assainit le HTML traduit et écarte les identifiants d'options inconnus", async () => {
    const { upsert, repository } = build();
    await upsert.execute({
      ...base,
      statementHtml: '<p>Hi</p><script>alert(1)</script><img src=x onerror="alert(1)">',
      optionLabels: { o1: "<b>Paris</b><script>x</script>", intrus: "pirate" },
    });
    const saved = repository.upsert.mock.calls[0]?.[1];
    expect(saved?.statementHtml).not.toMatch(/script|onerror/i);
    expect(saved?.optionLabels).toEqual({ o1: expect.not.stringMatching(/script/i) });
    expect(saved?.optionLabels).not.toHaveProperty("intrus");
  });

  it("refuse une question qui n'appartient pas à la formation", async () => {
    const { upsert, repository } = build();
    repository.upsert.mockResolvedValue(false);
    await expect(
      upsert.execute({ ...base, statementHtml: "<p>x</p>", optionLabels: null }),
    ).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
