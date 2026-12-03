import { ApiError } from "@/lib/api-client";

/** Message lisible pour un code d'erreur métier de la génération (appel direct ou tâche d'arrière-plan). */
export function aiMessageForCode(code: string | null | undefined, fallback: string): string {
  {
    switch (code) {
      case "IA_NON_CONFIGUREE":
        return "L'IA n'est pas configurée : demandez à l'administrateur de renseigner la clé dans Intégrations.";
      case "IA_REPONSE_INVALIDE":
        return "L'IA a renvoyé une réponse inexploitable. Réessayez.";
      case "IA_FOURNISSEUR_INDISPONIBLE":
        return "Le fournisseur d'IA est momentanément indisponible. Réessayez dans un instant.";
      case "CREDITS_INSUFFISANTS":
        return "Crédits IA insuffisants pour cette génération. Rechargez votre portefeuille dans la section Crédits IA.";
      case "IA_LIMITE_ATTEINTE":
        return "Trop de générations en peu de temps. Patientez quelques instants avant de réessayer.";
      case "IA_CONTENU_REFUSE":
        return "Le contenu produit a été refusé par la modération (lien, coordonnées ou propos inadaptés). Aucun crédit n'a été débité : relancez la génération.";
      case "IA_IMAGE_NON_CONFIGUREE":
        return "La génération d'images n'est pas configurée : demandez à l'administrateur de renseigner la clé dans Intégrations.";
      case "CONTENU_IA_NON_RELU":
        return "Du contenu généré par IA n'a pas été relu. Relisez-le puis cliquez sur « Marquer comme relu » avant de publier.";
      case "GENERATION_INTERROMPUE":
        return "La génération a été interrompue par un redémarrage du serveur. Aucun crédit n'a été débité pour l'étape en cours : relancez-la.";
      case "IA_ENTREE_REFUSEE":
        return fallback;
      case "FORMATION_SANS_MODULE":
        return "Générez d'abord au moins un module avant l'examen final.";
      case "MODULE_SANS_LECON":
        return "Ajoutez d'abord au moins une leçon à ce module : l'IA s'appuie sur son contenu pour écrire les questions.";
      case "EXAMEN_AVEC_TENTATIVES":
        return "Des apprenants ont déjà passé l'examen : il ne peut pas être régénéré.";
      case "QUIZ_AVEC_TENTATIVES":
        return "Des apprenants ont déjà passé ce quiz : les questions ne peuvent pas être remplacées. Choisissez « Ajouter aux questions existantes ».";
      default:
        return fallback;
    }
  }
}

/** Message lisible pour une erreur de l'API de génération (codes métier du backend). */
export function aiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return aiMessageForCode(error.code, error.message);
  return error instanceof Error ? error.message : "La génération a échoué.";
}
