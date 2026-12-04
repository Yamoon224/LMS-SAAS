import type { Metadata } from "next";
import { Suspense } from "react";

import { LearningBanner } from "@/features/enrollments/components/LearningTabs";
import { PurchasesPage } from "@/features/purchases/components/PurchasesPage";
import { getCopy } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return { title: copy.purchases.title };
}

export default async function Page() {
  const copy = await getCopy();
  return (
    <>
      <Suspense fallback={null}>
        <LearningBanner />
      </Suspense>
      <h2 className="font-display text-xl font-bold">{copy.purchases.title}</h2>
      <p className="mb-6 mt-2 max-w-2xl text-sm text-subtle">{copy.purchases.subtitle}</p>
      <PurchasesPage />
    </>
  );
}
