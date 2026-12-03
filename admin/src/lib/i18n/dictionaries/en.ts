import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const en: Dictionary = {
  common: commonCopy.en,
  dashboard: dashboardCopy.en,
  layout: layoutCopy.en,
  table: tableCopy.en,
  finance: financeCopy.en,
  language: {
    label: "Language",
  },
  nav: {
    main: "Main navigation",
    groups: {
      platform: "Platform",
      finance: "Finance",
      supervision: "Oversight",
      tracking: "Monitoring",
    },
    items: {
      home: "Dashboard",
      security: "Account security",
      tenants: "Companies",
      plans: "Plans & pricing",
      "admin-users": "Administrator accounts",
      languages: "Languages",
      integrations: "Integrations",
      "certificate-library": "Certificate templates",
      legal: "Legal pages",
      "notification-templates": "Email templates",
      payments: "Payments",
      refunds: "Refunds",
      wallets: "Finance & payouts",
      "offline-sales": "Off-platform sales",
      "finance-settings": "Financial settings",
      reconciliation: "Reconciliation",
      compliance: "Compliance",
      courses: "Courses",
      learners: "Learners",
      certificates: "Certificates",
      transactions: "Transactions",
      analytics: "Analytics",
      "ai-consumption": "AI usage",
      "ai-settings": "AI generation",
      health: "Technical health",
      "audit-log": "Audit log",
    },
  },
};
