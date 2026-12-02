import { ApiError } from "@/lib/api-client";

/** Message lisible pour une erreur de l'API de génération (codes métier du backend). */
export function aiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "IA_NON_CONFIGUREE":
        return "L'IA n'est pas configurée : demandez à l'administrateur de renseigner la clé dans Intégrations.";
      case "IA_REPONSE_INVALIDE":
        return "L'IA a renvoyé une réponse inexploitable. Réessayez.";
      case "IA_FOURNISSEUR_INDISPONIBLE":
        return "Le fournisseur d'IA est momentanément indisponible. Réessayez dans un instant.";
      case "FORMATION_SANS_MODULE":
        return "Générez d'abord au moins un module avant l'examen final.";
      case "MODULE_SANS_LECON":
        return "Ajoutez d'abord au moins une leçon à ce module : l'IA s'appuie sur son contenu pour écrire les questions.";
      case "EXAMEN_AVEC_TENTATIVES":
        return "Des apprenants ont déjà passé l'examen : il ne peut pas être régénéré.";
      case "QUIZ_AVEC_TENTATIVES":
        return "Des apprenants ont déjà passé ce quiz : les questions ne peuvent pas être remplacées. Choisissez « Ajouter aux questions existantes ».";
      default:
        return error.message;
    }
  }
  return error instanceof Error ? error.message : "La génération a échoué.";
}
