import type { Question } from "../domain/question.entity";

import { toQuestionResponse } from "./assessment-response";

describe("toQuestionResponse", () => {
  it("aplatit la question et expose isCorrect (vue gestionnaire)", () => {
    const question = {
      id: "q1",
      type: "SINGLE_CHOICE",
      statementHtml: "<p>?</p>",
      explanation: "parce que",
      points: 2,
      order: 1,
      moduleWeight: 9,
      props: { secret: true },
      options: [
        { id: "o1", label: "A", isCorrect: true, order: 0, extra: "x" },
        { id: "o2", label: "B", isCorrect: false, order: 1 },
      ],
    } as unknown as Question;

    const result = toQuestionResponse(question);

    expect(result).toEqual({
      id: "q1",
      type: "SINGLE_CHOICE",
      statementHtml: "<p>?</p>",
      explanation: "parce que",
      points: 2,
      order: 1,
      options: [
        { id: "o1", label: "A", isCorrect: true, order: 0 },
        { id: "o2", label: "B", isCorrect: false, order: 1 },
      ],
    });
    expect(result).not.toHaveProperty("props");
  });
});
