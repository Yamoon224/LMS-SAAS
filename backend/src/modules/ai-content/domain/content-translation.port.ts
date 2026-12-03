/** Résultat de la demande de traduction d'une langue (voir le module de traduction IA). */
export interface ContentTranslationOutcome {
  locale: string;
  status: "STARTED" | "SKIPPED" | "INSUFFICIENT_CREDITS" | "FAILED";
  jobId?: string;
  credits?: number;
  message?: string;
}

/**
 * Traduction du contenu qui vient d'être généré : confiée au module de traduction IA, avec sa propre estimation et
 * sa propre facturation en crédits. Ne lève jamais : la génération a déjà réussi et été facturée.
 */
export interface ContentTranslationPort {
  translate(
    tenantId: string,
    courseId: string,
    locales: readonly string[],
  ): Promise<ContentTranslationOutcome[]>;
}

export const CONTENT_TRANSLATION = Symbol("CONTENT_TRANSLATION");
