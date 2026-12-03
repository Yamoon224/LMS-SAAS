import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const es: Dictionary = {
  common: commonCopy.es,
  dashboard: dashboardCopy.es,
  layout: layoutCopy.es,
  table: tableCopy.es,
  finance: financeCopy.es,
  language: {
    label: "Idioma",
  },
  nav: {
    main: "Navegación principal",
    groups: {
      platform: "Plataforma",
      finance: "Finanzas",
      supervision: "Supervisión",
      tracking: "Seguimiento",
    },
    items: {
      home: "Panel de control",
      security: "Seguridad de la cuenta",
      tenants: "Empresas",
      plans: "Planes y tarifas",
      "admin-users": "Cuentas de administrador",
      languages: "Idiomas",
      integrations: "Integraciones",
      "certificate-library": "Plantillas de certificados",
      legal: "Páginas legales",
      "notification-templates": "Plantillas de correo",
      payments: "Pagos",
      refunds: "Reembolsos",
      wallets: "Finanzas y transferencias",
      "offline-sales": "Ventas fuera de la plataforma",
      "finance-settings": "Ajustes financieros",
      reconciliation: "Conciliación",
      compliance: "Cumplimiento",
      courses: "Cursos",
      learners: "Alumnos",
      certificates: "Certificados",
      transactions: "Transacciones",
      analytics: "Analítica",
      "ai-consumption": "Consumo de IA",
      "ai-settings": "Generación con IA",
      health: "Estado técnico",
      "audit-log": "Registro de auditoría",
    },
  },
};
