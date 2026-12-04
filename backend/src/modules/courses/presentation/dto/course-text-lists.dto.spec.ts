import "reflect-metadata";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { CreateCourseDto } from "./create-course.dto";

const base = {
  title: "Titre",
  type: "CERTIFYING",
  progressionMode: "SEQUENTIAL",
  sourceLocale: "fr",
  price: 0,
  currency: "XOF",
  instructorIds: ["u1"],
};

async function check(extra: Record<string, unknown>) {
  const dto = plainToInstance(CreateCourseDto, { ...base, ...extra });
  return { dto, errors: await validate(dto) };
}

describe("CreateCourseDto - objectifs et prérequis", () => {
  it("trim et retire les éléments vides", async () => {
    const { dto, errors } = await check({ learningObjectives: ["  A  ", "", "   "], requirements: ["B"] });
    expect(errors).toHaveLength(0);
    expect(dto.learningObjectives).toEqual(["A"]);
    expect(dto.requirements).toEqual(["B"]);
  });

  it("champs optionnels", async () => {
    expect((await check({})).errors).toHaveLength(0);
  });

  it("refuse plus de 12 éléments", async () => {
    const { errors } = await check({ requirements: Array.from({ length: 13 }, (_, i) => `x${i}`) });
    expect(errors).toHaveLength(1);
  });

  it("refuse un élément de plus de 200 caractères", async () => {
    const { errors } = await check({ learningObjectives: ["a".repeat(201)] });
    expect(errors).toHaveLength(1);
  });

  it("refuse un type non textuel et une valeur non tableau", async () => {
    expect((await check({ learningObjectives: [1] })).errors).toHaveLength(1);
    expect((await check({ requirements: "texte" })).errors).toHaveLength(1);
  });
});
