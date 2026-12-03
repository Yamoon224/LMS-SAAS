import { commonCopy } from "../sections/common";
import { dashboardCopy } from "../sections/dashboard";
import { financeCopy } from "../sections/finance";
import { layoutCopy } from "../sections/layout";
import { tableCopy } from "../sections/table";

import type { Dictionary } from "./fr";

export const zh: Dictionary = {
  common: commonCopy.zh,
  dashboard: dashboardCopy.zh,
  layout: layoutCopy.zh,
  table: tableCopy.zh,
  finance: financeCopy.zh,
  language: {
    label: "语言",
  },
  nav: {
    main: "主导航",
    groups: {
      platform: "平台",
      finance: "财务",
      supervision: "监管",
      tracking: "监控",
    },
    items: {
      home: "仪表盘",
      security: "账户安全",
      tenants: "企业",
      plans: "套餐与定价",
      "admin-users": "管理员账户",
      languages: "语言",
      integrations: "集成",
      "certificate-library": "证书模板",
      legal: "法律页面",
      "notification-templates": "邮件模板",
      payments: "支付",
      refunds: "退款",
      wallets: "财务与结算",
      "offline-sales": "平台外销售",
      "finance-settings": "财务设置",
      reconciliation: "对账",
      compliance: "合规",
      courses: "课程",
      learners: "学员",
      certificates: "证书",
      transactions: "交易",
      analytics: "数据分析",
      "ai-consumption": "AI 用量",
      "ai-settings": "AI 生成",
      health: "技术状态",
      "audit-log": "审计日志",
    },
  },
};
