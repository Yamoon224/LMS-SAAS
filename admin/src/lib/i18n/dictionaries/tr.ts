import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const tr: Dictionary = {
  common: commonCopy.tr,
  dashboard: dashboardCopy.tr,
  layout: layoutCopy.tr,
  table: tableCopy.tr,
  finance: financeCopy.tr,
  language: {
    label: "Dil",
  },
  nav: {
    main: "Ana gezinme",
    groups: {
      platform: "Platform",
      finance: "Finans",
      supervision: "Denetim",
      tracking: "İzleme",
    },
    items: {
      home: "Gösterge paneli",
      security: "Hesap güvenliği",
      tenants: "Şirketler",
      plans: "Planlar ve fiyatlandırma",
      "admin-users": "Yönetici hesapları",
      languages: "Diller",
      integrations: "Entegrasyonlar",
      "certificate-library": "Sertifika şablonları",
      legal: "Yasal sayfalar",
      "notification-templates": "E-posta şablonları",
      payments: "Ödemeler",
      refunds: "İadeler",
      wallets: "Finans ve ödemeler",
      "offline-sales": "Platform dışı satışlar",
      "finance-settings": "Finans ayarları",
      reconciliation: "Mutabakat",
      compliance: "Uyumluluk",
      courses: "Eğitimler",
      learners: "Öğrenenler",
      certificates: "Sertifikalar",
      transactions: "İşlemler",
      analytics: "Analitik",
      "ai-consumption": "Yapay zekâ kullanımı",
      "ai-settings": "Yapay zekâ üretimi",
      health: "Teknik durum",
      "audit-log": "Denetim günlüğü",
    },
  },
};
