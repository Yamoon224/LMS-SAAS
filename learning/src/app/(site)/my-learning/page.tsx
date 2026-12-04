import type { Metadata } from "next";
import { Suspense } from "react";

import { LearnerDashboard } from "@/features/dashboard/components/LearnerDashboard";
import { LearningBanner } from "@/features/enrollments/components/LearningTabs";
import { MyLearningList } from "@/features/enrollments/components/MyLearningList";
import { getCopy } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return { title: copy.learning.title, robots: { index: false } };
}

export default async function MyLearningPage() {
  const copy = await getCopy();
  return (
    <div className="flex flex-col gap-8">
      <div>
        <Suspense fallback={null}>
          <LearningBanner />
          <LearnerDashboard />
        </Suspense>
      </div>
      <section aria-labelledby="all-courses" className="flex flex-col gap-4">
        <h2 id="all-courses" className="font-display text-xl font-bold">
          {copy.vitrine.dashboard.allCourses}
        </h2>
        <Suspense fallback={null}>
          <MyLearningList />
        </Suspense>
      </section>
    </div>
  );
}
