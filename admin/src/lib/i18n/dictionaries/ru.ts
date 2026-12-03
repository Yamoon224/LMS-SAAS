import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const ru: Dictionary = {
  common: commonCopy.ru,
  dashboard: dashboardCopy.ru,
  layout: layoutCopy.ru,
  table: tableCopy.ru,
  finance: financeCopy.ru,
  language: {
    label: "Язык",
  },
  nav: {
    main: "Основная навигация",
    groups: {
      platform: "Платформа",
      finance: "Финансы",
      supervision: "Контроль",
      tracking: "Мониторинг",
    },
    items: {
      home: "Панель управления",
      security: "Безопасность аккаунта",
      tenants: "Компании",
      plans: "Тарифы и цены",
      "admin-users": "Учётные записи администраторов",
      languages: "Языки",
      integrations: "Интеграции",
      "certificate-library": "Шаблоны сертификатов",
      legal: "Юридические страницы",
      "notification-templates": "Шаблоны писем",
      payments: "Платежи",
      refunds: "Возвраты",
      wallets: "Финансы и выплаты",
      "offline-sales": "Продажи вне платформы",
      "finance-settings": "Финансовые настройки",
      reconciliation: "Сверка",
      compliance: "Соответствие требованиям",
      courses: "Курсы",
      learners: "Слушатели",
      certificates: "Сертификаты",
      transactions: "Транзакции",
      analytics: "Аналитика",
      "ai-consumption": "Использование ИИ",
      "ai-settings": "Генерация ИИ",
      health: "Техническое состояние",
      "audit-log": "Журнал аудита",
    },
  },
};
