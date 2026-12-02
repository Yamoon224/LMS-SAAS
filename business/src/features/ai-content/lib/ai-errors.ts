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
      case "FORMATION_NON_BROUILLON":
        return "La génération n'est possible que sur une formation en brouillon.";
      case "FORMATION_SANS_MODULE":
        return "Générez d'abord au moins un module avant l'examen final.";
      default:
        return error.message;
    }
  }
  return error instanceof Error ? error.message : "La génération a échoué.";
}
