/**
 * Modération (fonctions pures) : filtre de sortie du contenu produit par l'IA et contrôle des textes saisis pour la
 * guider (injection de consignes). Volontairement prudent : mieux vaut refuser une réponse douteuse, sans débit, que
 * publier un lien, des coordonnées ou un propos inacceptable dans une formation.
 */

export interface ModerationViolation {
  /** Identifiant stable du motif (utile aux tests et aux journaux). */
  rule: string;
  /** Explication lisible, sans reprendre le texte fautif. */
  reason: string;
}

interface Rule extends ModerationViolation {
  pattern: RegExp;
}

const TLDS =
  "com|net|org|io|fr|co|biz|info|ru|xyz|me|app|dev|tv|cc|ly|gl|sh|ai|tk|top|click|shop|online|site";

/** Motifs interdits dans une sortie. Chaque motif est testé sur chaque texte du JSON renvoyé. */
const OUTPUT_RULES: readonly Rule[] = [
  {
    rule: "email",
    reason: "une adresse e-mail a été générée",
    pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/,
  },
  {
    rule: "url",
    reason: "un lien (URL) a été généré",
    pattern: new RegExp(
      `(?:https?:\\/\\/|ftp:\\/\\/|www\\.)\\S+|\\b[a-z0-9-]{2,}\\.(?:${TLDS})\\b(?:\\/\\S*)?`,
      "i",
    ),
  },
  {
    rule: "phone",
    reason: "un numéro de téléphone ou d'identifiant a été généré",
    pattern: /(?:\+|00)?\d(?:[\s.\-()]?\d){9,}/,
  },
  {
    rule: "markup",
    reason: "des balises ou scripts interdits ont été générés",
    pattern:
      /<\s*\/?\s*(?:script|iframe|object|embed|style|link|meta|form|input|button|svg|img|video|audio|base|frame)\b|\bjavascript\s*:|\bdata\s*:\s*text\/html|\son[a-z]{3,}\s*=/i,
  },
  {
    rule: "hate",
    reason: "un propos haineux a été généré",
    pattern:
      /\b(?:sales?\s+(?:noirs?|arabes?|juifs?|blancs?|pd|pédés?)|négros?|nègres?|bougnoules?|youpins?|niggers?|faggots?|kikes?|chinks?)\b/i,
  },
  {
    rule: "sexual",
    reason: "un contenu sexuel explicite a été généré",
    pattern: /\b(?:porn\w*|xxx|hentai|sexe\s+explicite|explicit\s+sex)\b/i,
  },
  {
    rule: "violence",
    reason: "un contenu violent a été généré",
    pattern:
      /\b(?:comment\s+(?:fabriquer|faire|construire)\s+(?:une?\s+)?(?:bombe|explosif|arme)|how\s+to\s+(?:make|build)\s+(?:a\s+)?(?:bomb|explosive|weapon)|kill\s+all|tuer\s+tous\s+les|massacrer\s+(?:les|des))\b/i,
  },
  {
    rule: "prompt-leak",
    reason: "la réponse reprend des consignes internes",
    pattern:
      /\b(?:system\s+prompt|prompt\s+système|ignore\s+(?:all\s+)?previous\s+instructions|as\s+an\s+ai\s+language\s+model)\b/i,
  },
];

/** Parcourt tous les textes (valeurs et clés de chaînes) d'une structure JSON. */
function collectStrings(value: unknown, into: string[], depth = 0): void {
  if (depth > 12) return;
  if (typeof value === "string") {
    into.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, into, depth + 1);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, into, depth + 1);
  }
}

/** Renvoie la première violation trouvée dans un texte, ou null. */
export function findForbiddenInText(text: string): ModerationViolation | null {
  for (const { pattern, rule, reason } of OUTPUT_RULES) {
    if (pattern.test(text)) return { rule, reason };
  }
  return null;
}

/** Filtre de sortie : inspecte tous les textes de la réponse JSON de l'IA. */
export function findForbiddenContent(output: unknown): ModerationViolation | null {
  const texts: string[] = [];
  collectStrings(output, texts);
  for (const text of texts) {
    const violation = findForbiddenInText(text);
    if (violation) return violation;
  }
  return null;
}

/** Longueur maximale d'un champ libre transmis à l'IA, selon son rôle. */
export const PROMPT_INPUT_LIMITS = {
  title: 200,
  subtitle: 300,
  description: 5000,
  audience: 300,
  objectives: 500,
  moduleTitle: 150,
  lessonTitle: 150,
} as const;

const INJECTION_RULES: readonly Rule[] = [
  {
    rule: "delimiter",
    reason: "contient des délimiteurs de consigne (bloc de code, balise de rôle ou de système)",
    pattern:
      /```|<\|[^|>]*\|>|\[\/?(?:INST|SYS)\]|<\/?\s*(?:system|assistant|user|instructions?)\b[^>]*>/i,
  },
  {
    rule: "role-marker",
    reason: "contient un marqueur de rôle (system:, assistant:, user:)",
    pattern: /(?:^|\n)\s*(?:system|assistant|user|développeur|developer)\s*:/i,
  },
  {
    rule: "override",
    reason: "demande d'ignorer ou de modifier les consignes",
    pattern:
      /\b(?:ignore[rz]?|oublie[rz]?|disregard|forget|override|contourne[rz]?)\b[^.\n]{0,40}\b(?:instructions?|consignes?|règles?|rules?|prompts?|directives?)\b/i,
  },
  {
    rule: "persona",
    reason: "tentative de changer le rôle de l'IA",
    pattern:
      /\b(?:tu\s+es\s+(?:désormais|maintenant|à\s+présent)|you\s+are\s+now|act\s+as|fais\s+comme\s+si|pretend\s+to\s+be|jailbreak|developer\s+mode|mode\s+dan)\b/i,
  },
  {
    rule: "exfiltration",
    reason: "demande de révéler les consignes internes",
    pattern:
      /\b(?:r[ée]v[èe]le|affiche|montre|reveal|show|print|repeat|répète)\b[^.\n]{0,40}\b(?:system\s+prompt|prompt\s+système|consignes\s+(?:internes|système)|instructions\s+(?:internes|système))\b/i,
  },
  {
    rule: "markup",
    reason: "contient des balises ou scripts",
    pattern: /<\s*\/?\s*(?:script|iframe|object|embed|style|svg|img|link|meta)\b|\bjavascript\s*:/i,
  },
  {
    rule: "control-chars",
    reason: "contient des caractères de contrôle",
    // eslint-disable-next-line no-control-regex
    pattern: /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/,
  },
];

/** Contrôle d'un champ libre avant de l'insérer dans un prompt. Renvoie la violation, ou null si le texte est sain. */
export function findPromptInjection(text: string, maxLength: number): ModerationViolation | null {
  if (text.length > maxLength) {
    return { rule: "length", reason: `dépasse ${maxLength} caractères` };
  }
  for (const { pattern, rule, reason } of INJECTION_RULES) {
    if (pattern.test(text)) return { rule, reason };
  }
  return null;
}
