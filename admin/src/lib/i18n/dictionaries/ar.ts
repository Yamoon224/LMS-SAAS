import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const ar: Dictionary = {
  common: commonCopy.ar,
  dashboard: dashboardCopy.ar,
  layout: layoutCopy.ar,
  table: tableCopy.ar,
  finance: financeCopy.ar,
  language: {
    label: "اللغة",
  },
  nav: {
    main: "التنقل الرئيسي",
    groups: {
      platform: "المنصة",
      finance: "المالية",
      supervision: "الإشراف",
      tracking: "المتابعة",
    },
    items: {
      home: "لوحة التحكم",
      security: "أمان الحساب",
      tenants: "الشركات",
      plans: "الخطط والأسعار",
      "admin-users": "حسابات المسؤولين",
      languages: "اللغات",
      integrations: "التكاملات",
      "certificate-library": "قوالب الشهادات",
      legal: "الصفحات القانونية",
      "notification-templates": "قوالب البريد الإلكتروني",
      payments: "المدفوعات",
      refunds: "المبالغ المستردة",
      wallets: "المالية والتحويلات",
      "offline-sales": "المبيعات خارج المنصة",
      "finance-settings": "الإعدادات المالية",
      reconciliation: "التسوية",
      compliance: "الامتثال",
      courses: "الدورات",
      learners: "المتعلمون",
      certificates: "الشهادات",
      transactions: "المعاملات",
      analytics: "التحليلات",
      "ai-consumption": "استهلاك الذكاء الاصطناعي",
      "ai-settings": "التوليد بالذكاء الاصطناعي",
      health: "الحالة التقنية",
      "audit-log": "سجل التدقيق",
    },
  },
};
