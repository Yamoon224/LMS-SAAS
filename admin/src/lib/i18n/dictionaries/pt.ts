import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const pt: Dictionary = {
  common: commonCopy.pt,
  dashboard: dashboardCopy.pt,
  layout: layoutCopy.pt,
  table: tableCopy.pt,
  finance: financeCopy.pt,
  language: {
    label: "Idioma",
  },
  nav: {
    main: "Navegação principal",
    groups: {
      platform: "Plataforma",
      finance: "Finanças",
      supervision: "Supervisão",
      tracking: "Acompanhamento",
    },
    items: {
      home: "Painel",
      security: "Segurança da conta",
      tenants: "Empresas",
      plans: "Planos e preços",
      "admin-users": "Contas de administrador",
      languages: "Idiomas",
      integrations: "Integrações",
      "certificate-library": "Modelos de certificados",
      legal: "Páginas legais",
      "notification-templates": "Modelos de e-mail",
      payments: "Pagamentos",
      refunds: "Reembolsos",
      wallets: "Finanças e repasses",
      "offline-sales": "Vendas fora da plataforma",
      "finance-settings": "Definições financeiras",
      reconciliation: "Conciliação",
      compliance: "Conformidade",
      courses: "Cursos",
      learners: "Alunos",
      certificates: "Certificados",
      transactions: "Transações",
      analytics: "Análises",
      "ai-consumption": "Consumo de IA",
      "ai-settings": "Geração com IA",
      health: "Estado técnico",
      "audit-log": "Registo de auditoria",
    },
  },
};
