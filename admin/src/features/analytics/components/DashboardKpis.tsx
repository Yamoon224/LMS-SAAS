"use client";

import { useMemo } from "react";

import { usePlatformDashboard } from "../hooks/usePlatformDashboard";
import { toDateInput } from "../schemas/analytics.schema";

import { arrCard, currentCards, KpiGroup, mrrCard, periodCards } from "./PlatformKpiGrid";

import { useCopy, useLocale } from "@/lib/i18n/client";


/**
 * Indicateurs de l'accueil, regroupés par horizon : le mois en cours, l'année en cours (avec son millésime)
 * et l'état actuel. Chaque groupe remplit ses lignes sans trou.
 */
export function DashboardKpis() {
  const { kpi } = useCopy().dashboard;
  const locale = useLocale();
  const { month, year, ranges } = useMemo(() => {
    const now = new Date();
    return {
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(now),
      year: String(now.getFullYear()),
      ranges: {
        month: { from: toDateInput(new Date(now.getFullYear(), now.getMonth(), 1)), to: toDateInput(now) },
        year: { from: toDateInput(new Date(now.getFullYear(), 0, 1)), to: toDateInput(now) },
      },
    };
  }, [locale]);

  const monthly = usePlatformDashboard(ranges.month);
  const yearly = usePlatformDashboard(ranges.year);

  return (
    <section aria-labelledby="kpi-title" className="flex flex-col gap-6">
      <h2 id="kpi-title" className="text-lg font-semibold">
        {kpi.title}
      </h2>
      <KpiGroup
        title={kpi.thisMonth}
        qualifier={month}
        cards={[mrrCard(monthly.data, kpi), ...periodCards(monthly.data, kpi)]}
        isLoading={monthly.isLoading}
      />
      <KpiGroup
        title={kpi.thisYear}
        qualifier={year}
        cards={[arrCard(yearly.data, kpi), ...periodCards(yearly.data, kpi)]}
        isLoading={yearly.isLoading}
      />
      <KpiGroup title={kpi.current} cards={currentCards(monthly.data, kpi)} isLoading={monthly.isLoading} />
    </section>
  );
}
