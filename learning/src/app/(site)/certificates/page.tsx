import type { Metadata } from "next";
import { Suspense } from "react";

import { CertificatesPage } from "@/features/certificates/components/CertificatesPage";
import { LearningBanner } from "@/features/enrollments/components/LearningTabs";
import { getCopy } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return { title: copy.certificates.title };
}

export default async function Page() {
  const copy = await getCopy();
  return (
    <>
      <Suspense fallback={null}>
        <LearningBanner />
      </Suspense>
      <h2 className="font-display text-xl font-bold">{copy.certificates.title}</h2>
      <p className="mb-6 mt-2 max-w-2xl text-sm text-subtle">{copy.certificates.subtitle}</p>
      <CertificatesPage />
    </>
  );
}
