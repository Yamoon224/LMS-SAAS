"use client";

import { useState } from "react";

import { CourseCardsView } from "./CourseCardsView";
import { TenantFilter } from "./TenantFilter";

import { useSupervisedCourses } from "@/features/supervision/hooks/useSupervision";

/** ADM-29 : liste globale des formations (toutes entreprises), en cartes paginées. */
export function CoursesSupervision() {
  const [tenantId, setTenantId] = useState<string | undefined>();
  const { data, isLoading, isError, error, refetch } = useSupervisedCourses(tenantId);

  return (
    <div className="flex flex-col gap-4">
      <TenantFilter value={tenantId} onChange={setTenantId} />
      <CourseCardsView courses={data} isLoading={isLoading} error={isError ? error : undefined} onRetry={() => void refetch()} />
    </div>
  );
}
