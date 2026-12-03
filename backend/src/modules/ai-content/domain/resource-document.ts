/**
 * Document PDF de ressources d'un module : conversion pure du HTML limité produit par l'IA (p, h3, ul, ol, li,
 * strong, em, blockquote) en blocs de texte simples, que le rendu PDF dessine.
 */
export type DocumentBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "bullet"; text: string }
  | { kind: "numbered"; text: string; index: number }
  | { kind: "quote"; text: string };

export interface ResourceDocument {
  title: string;
  subtitle: string;
  language: string;
  blocks: DocumentBlock[];
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function decode(text: string): string {
  return text.replace(
    /&(?:amp|lt|gt|quot|apos|nbsp|#39);/g,
    (entity) => ENTITIES[entity] ?? entity,
  );
}

function plain(fragment: string): string {
  return decode(fragment.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** Découpe le HTML en blocs ; les balises inconnues sont ignorées, leur texte est conservé. */
export function htmlToBlocks(html: string): DocumentBlock[] {
  const blocks: DocumentBlock[] = [];
  const pattern = /<(h3|p|blockquote|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  let consumed = 0;
  while ((match = pattern.exec(html)) !== null) {
    consumed += 1;
    const tag = (match[1] ?? "").toLowerCase();
    const inner = match[2] ?? "";
    if (tag === "h3") {
      const text = plain(inner);
      if (text) blocks.push({ kind: "heading", text });
    } else if (tag === "p") {
      const text = plain(inner);
      if (text) blocks.push({ kind: "paragraph", text });
    } else if (tag === "blockquote") {
      const text = plain(inner);
      if (text) blocks.push({ kind: "quote", text });
    } else {
      const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((item) => plain(item[1] ?? ""))
        .filter(Boolean);
      items.forEach((text, index) => {
        blocks.push(
          tag === "ol" ? { kind: "numbered", text, index: index + 1 } : { kind: "bullet", text },
        );
      });
    }
  }
  if (consumed === 0) {
    const text = plain(html);
    if (text) blocks.push({ kind: "paragraph", text });
  }
  return blocks;
}

export function buildResourceDocument(input: {
  courseTitle: string;
  moduleTitle: string;
  html: string;
  language: string;
}): ResourceDocument {
  return {
    title: input.moduleTitle,
    subtitle: input.courseTitle,
    language: input.language,
    blocks: htmlToBlocks(input.html),
  };
}

const FILE_LABELS: Record<string, string> = {
  fr: "Fiche de synthèse et exercices",
  en: "Summary sheet and exercises",
  es: "Ficha de síntesis y ejercicios",
  pt: "Ficha de síntese e exercícios",
  ar: "ملخص وتمارين",
  de: "Zusammenfassung und Übungen",
  it: "Scheda di sintesi ed esercizi",
  ru: "Конспект и упражнения",
  tr: "Özet ve alıştırmalar",
  zh: "总结与练习",
};

/** Titre de la leçon de téléchargement, dans la langue de la formation. */
export function resourceFileLabel(language: string): string {
  return FILE_LABELS[language.toLowerCase().slice(0, 2)] ?? FILE_LABELS.fr ?? "";
}
