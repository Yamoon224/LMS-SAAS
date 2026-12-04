// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { textListSchema } from "../schemas/course.schema";

import { CourseTextListField } from "./CourseTextListField";

function setup(value: string[]) {
  const onChange = vi.fn();
  render(
    <CourseTextListField title="Objectifs" itemLabel="Objectif" value={value} onChange={onChange} />,
  );
  return onChange;
}

describe("CourseTextListField", () => {
  it("ajoute une ligne vide", () => {
    const onChange = setup(["A"]);
    fireEvent.click(screen.getByRole("button", { name: /ajouter une ligne/i }));
    expect(onChange).toHaveBeenCalledWith(["A", ""]);
  });

  it("supprime une ligne", () => {
    const onChange = setup(["A", "B"]);
    fireEvent.click(screen.getByRole("button", { name: "Supprimer objectif 1" }));
    expect(onChange).toHaveBeenCalledWith(["B"]);
  });

  it("réordonne une ligne", () => {
    const onChange = setup(["A", "B"]);
    fireEvent.click(screen.getByRole("button", { name: "Descendre objectif 1" }));
    expect(onChange).toHaveBeenCalledWith(["B", "A"]);
  });

  it("édite une ligne", () => {
    const onChange = setup(["A"]);
    fireEvent.change(screen.getByLabelText("Objectif 1"), { target: { value: "Z" } });
    expect(onChange).toHaveBeenCalledWith(["Z"]);
  });

  it("désactive monter sur la première ligne", () => {
    setup(["A", "B"]);
    expect(screen.getByRole("button", { name: "Monter objectif 1" })).toBeDisabled();
  });
});

describe("textListSchema", () => {
  it("trim et retire les lignes vides", () => {
    expect(textListSchema.parse([" A ", "", "  "])).toEqual(["A"]);
  });
  it("refuse plus de 12 lignes ou 200 caractères", () => {
    expect(textListSchema.safeParse(Array.from({ length: 13 }, (_, i) => `x${i}`)).success).toBe(false);
    expect(textListSchema.safeParse(["a".repeat(201)]).success).toBe(false);
  });
});
