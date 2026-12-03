import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

/**
 * Dictionnaire de référence (français) de l'interface Admin. Les autres langues doivent avoir exactement les mêmes
 * clés (vérifié par dictionaries.test.ts). Les clés `common.*` et `dashboard.*` reprennent celles de l'ancien gabarit.
 */
export const fr = {
  common: commonCopy.fr,
  dashboard: dashboardCopy.fr,
  layout: layoutCopy.fr,
  table: tableCopy.fr,
  finance: financeCopy.fr,
  language: {
    label: "Langue",
  },
  nav: {
    main: "Navigation principale",
    groups: {
      platform: "Plateforme",
      finance: "Finances",
      supervision: "Supervision",
      tracking: "Suivi",
    },
    /** Clé = chemin de la page sans « / » (« home » pour l'accueil). */
    items: {
      home: "Tableau de bord",
      security: "Sécurité du compte",
      tenants: "Entreprises",
      plans: "Plans & tarification",
      "admin-users": "Comptes administrateurs",
      languages: "Langues",
      integrations: "Intégrations",
      "certificate-library": "Modèles de certificats",
      legal: "Pages légales",
      "notification-templates": "Modèles d'e-mails",
      payments: "Paiements",
      refunds: "Remboursements",
      wallets: "Finances & reversements",
      "offline-sales": "Ventes hors plateforme",
      "finance-settings": "Paramètres financiers",
      reconciliation: "Rapprochement",
      compliance: "Conformité",
      courses: "Formations",
      learners: "Apprenants",
      certificates: "Certificats",
      transactions: "Transactions",
      analytics: "Analytique",
      "ai-consumption": "Consommation IA",
      "ai-settings": "Génération IA",
      health: "Santé technique",
      "audit-log": "Journal d'audit",
    },
  },
};

type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };
export type Dictionary = DeepString<typeof fr>;
