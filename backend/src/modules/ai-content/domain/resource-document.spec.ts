import { buildCoverPrompt } from "./cover-prompt";
import { buildResourceDocument, htmlToBlocks, resourceFileLabel } from "./resource-document";

describe("htmlToBlocks", () => {
  it("convertit titres, paragraphes, listes et citations en blocs", () => {
    const blocks = htmlToBlocks(
      "<h3>Glossaire</h3><p>Un <strong>terme</strong> &amp; sa d&eacute;finition.</p>" +
        "<ul><li>Premier</li><li>Second</li></ul><ol><li>Un</li><li>Deux</li></ol><blockquote>Citation</blockquote>",
    );
    expect(blocks).toEqual([
      { kind: "heading", text: "Glossaire" },
      { kind: "paragraph", text: "Un terme & sa d&eacute;finition." },
      { kind: "bullet", text: "Premier" },
      { kind: "bullet", text: "Second" },
      { kind: "numbered", text: "Un", index: 1 },
      { kind: "numbered", text: "Deux", index: 2 },
      { kind: "quote", text: "Citation" },
    ]);
  });

  it("garde le texte d'un contenu sans balise de bloc", () => {
    expect(htmlToBlocks("Texte brut <em>sans</em> bloc")).toEqual([
      { kind: "paragraph", text: "Texte brut sans bloc" },
    ]);
  });

  it("ignore les blocs vides et les éléments de liste vides", () => {
    expect(htmlToBlocks("<p> </p><ul><li></li><li>Utile</li></ul>")).toEqual([
      { kind: "bullet", text: "Utile" },
    ]);
  });

  it("ne laisse passer aucune balise dans le texte", () => {
    const blocks = htmlToBlocks("<p>Avant <script>alert(1)</script> après</p>");
    expect(JSON.stringify(blocks)).not.toContain("<");
  });
});

describe("buildResourceDocument", () => {
  it("porte le titre du module, celui de la formation et la langue", () => {
    const document = buildResourceDocument({
      courseTitle: "Communication",
      moduleTitle: "Les bases",
      html: "<p>Contenu</p>",
      language: "fr",
    });
    expect(document).toMatchObject({
      title: "Les bases",
      subtitle: "Communication",
      language: "fr",
    });
    expect(document.blocks).toHaveLength(1);
  });
});

describe("resourceFileLabel", () => {
  it("traduit le titre selon la langue, repli en français", () => {
    expect(resourceFileLabel("en")).toBe("Summary sheet and exercises");
    expect(resourceFileLabel("fr-CA")).toBe("Fiche de synthèse et exercices");
    expect(resourceFileLabel("xx")).toBe("Fiche de synthèse et exercices");
  });
});

describe("buildCoverPrompt", () => {
  it("interdit texte et logos et reprend le thème", () => {
    const prompt = buildCoverPrompt({
      title: "Leadership",
      subtitle: "Piloter une équipe",
      category: "Management",
    });
    expect(prompt).toContain("Leadership");
    expect(prompt).toContain("Piloter une équipe");
    expect(prompt).toContain("Management");
    expect(prompt).toContain("aucun texte");
  });

  it("omet les champs absents", () => {
    expect(buildCoverPrompt({ title: "Seul" })).not.toContain("Thème");
  });
});
