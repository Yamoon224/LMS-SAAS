"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { CourseCardsView } from "./CourseCardsView";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useCourses } from "@/features/courses/hooks/useCourses";

export function CourseList() {
  const { data: courses, isLoading, isError, error, refetch } = useCourses();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Formations"
        description="Gérez le catalogue de formations de votre entreprise."
        actions={
          <Button asChild>
            <Link href="/courses/new">
              <Plus className="h-4 w-4" />
              Nouvelle formation
            </Link>
          </Button>
        }
      />
      <CourseCardsView courses={courses} isLoading={isLoading} error={isError ? error : undefined} onRetry={() => void refetch()} />
    </div>
  );
}
