import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/feedback/states";
import { getInstructor } from "@/features/catalogue/api/catalogue.server";
import { CourseCard } from "@/features/catalogue/components/CourseCard";
import { InstructorAvatar } from "@/features/catalogue/components/detail/InstructorAvatar";
import { InstructorBio } from "@/features/catalogue/components/detail/InstructorBio";
import { personJsonLd, serializeJsonLd } from "@/features/catalogue/lib/seo";
import { StarRating } from "@/features/reviews/components/StarRating";
import { getTenantProfile } from "@/features/tenant/tenant.server";
import { INTL_TAGS } from "@/lib/i18n/locales";
import { getCopy, getLocale } from "@/lib/i18n/server";
import { absoluteUrl } from "@/lib/site-url";
import { getSiteOrigin } from "@/lib/site-url.server";
import { safeUrl } from "@/lib/url";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const [result, copy, tenant, origin] = await Promise.all([getInstructor(id), getCopy(), getTenantProfile(), getSiteOrigin()]);
  if (!result.ok) return { title: copy.vitrine.instructorPage.notFound, robots: { index: false } };
  const instructor = result.data;
  const description = (instructor.bio?.trim() || copy.vitrine.instructorPage.metaDescription(instructor.name, instructor.courseCount)).slice(0, 300);
  const image = safeUrl(instructor.avatarUrl);
  const path = `/instructors/${encodeURIComponent(instructor.id)}`;
  const title = `${instructor.name} · ${tenant.name}`;
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "profile", title, description, siteName: tenant.name, url: path, ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: "summary", title, description, ...(image ? { images: [image] } : {}) },
  };
}

/** Page publique du formateur : profil, statistiques, biographie repliable et grille de ses formations publiées. */
export default async function InstructorPage({ params }: PageProps) {
  const { id } = await params;
  const [result, copy, locale, origin] = await Promise.all([getInstructor(id), getCopy(), getLocale(), getSiteOrigin()]);

  if (!result.ok) {
    if (result.status === 404) notFound();
    return (
      <div className="flex flex-col gap-4">
        <ErrorState title={copy.course.errorTitle} detail={result.message} />
        <Link href="/courses" className="flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline">
          <span aria-hidden="true" className="inline-block rtl:rotate-180">
            ←
          </span>{" "}
          {copy.course.backToCatalogue}
        </Link>
      </div>
    );
  }

  const instructor = result.data;
  const page = copy.vitrine.instructorPage;
  const bio = instructor.bio?.trim();
  const rated = instructor.ratingAverage != null && instructor.ratingCount > 0;
  const numbers = new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits: 1 });
  const path = `/instructors/${encodeURIComponent(instructor.id)}`;
  const jsonLd = personJsonLd({
    name: instructor.name,
    url: origin ? absoluteUrl(origin, path) : path,
    description: bio,
    imageUrl: safeUrl(instructor.avatarUrl),
  });

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        <InstructorAvatar name={instructor.name} avatarUrl={instructor.avatarUrl} className="h-32 w-32 text-4xl sm:h-40 sm:w-40 sm:text-5xl" />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-subtle">{page.eyebrow}</p>
            <h1 className="break-words font-display text-3xl font-bold tracking-tight sm:text-4xl">{instructor.name}</h1>
          </div>
          <ul aria-label={page.statsLabel} className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            {rated && (
              <li className="flex items-center gap-2">
                <span className="font-bold text-amber-700" aria-hidden="true">
                  {numbers.format(instructor.ratingAverage ?? 0)}
                </span>
                <StarRating value={instructor.ratingAverage ?? 0} />
              </li>
            )}
            {instructor.ratingCount > 0 && <li>{page.ratings(instructor.ratingCount)}</li>}
            <li>{copy.vitrine.landing.students(instructor.studentCount)}</li>
            <li>{page.courses(instructor.courseCount)}</li>
          </ul>
          {bio && (
            <section aria-labelledby="instructor-about">
              <h2 id="instructor-about" className="mb-2 font-display text-lg font-bold">
                {page.aboutTitle}
              </h2>
              <InstructorBio text={bio} />
            </section>
          )}
        </div>
      </header>

      <section aria-labelledby="instructor-courses">
        <h2 id="instructor-courses" className="mb-4 font-display text-xl font-bold sm:text-2xl">
          {page.coursesTitle}
        </h2>
        <ul className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {instructor.courses.map((course, index) => (
            <CourseCard key={course.id} course={course} priority={index < 4} />
          ))}
        </ul>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
    </article>
  );
}
