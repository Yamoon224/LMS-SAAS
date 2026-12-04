import type { Metadata } from "next";
import Link from "next/link";

import { ErrorState } from "@/components/feedback/states";
import { getCourse } from "@/features/catalogue/api/catalogue.server";
import { CourseInstructors, CourseRequirements, CourseSessions } from "@/features/catalogue/components/CourseDetailSections";
import { CourseContent } from "@/features/catalogue/components/detail/CourseContent";
import { CourseHero } from "@/features/catalogue/components/detail/CourseHero";
import { EnrollCard } from "@/features/catalogue/components/detail/EnrollCard";
import { ExpandableDescription } from "@/features/catalogue/components/detail/ExpandableDescription";
import { LearnBox } from "@/features/catalogue/components/detail/LearnBox";
import { MobileBuyBar } from "@/features/catalogue/components/detail/MobileBuyBar";
import { alternateLanguages, courseJsonLd, serializeJsonLd } from "@/features/catalogue/lib/seo";
import { ReviewForm } from "@/features/reviews/components/ReviewForm";
import { ReviewsSection } from "@/features/reviews/components/ReviewsSection";
import { getTenantProfile } from "@/features/tenant/tenant.server";
import { getCopy, getLocale } from "@/lib/i18n/server";
import { hasSession } from "@/lib/session";
import { absoluteUrl } from "@/lib/site-url";
import { getSiteOrigin } from "@/lib/site-url.server";
import { safeUrl } from "@/lib/url";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const [result, copy, tenant, origin] = await Promise.all([getCourse(id), getCopy(), getTenantProfile(), getSiteOrigin()]);
  if (!result.ok) return { title: copy.catalogue.title, robots: { index: false } };
  const course = result.data;
  const description = (course.subtitle ?? course.description ?? undefined)?.slice(0, 300);
  const image = safeUrl(course.coverImageUrl);
  const path = `/courses/${encodeURIComponent(course.id)}`;
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: course.title,
    description,
    alternates: { canonical: path, languages: alternateLanguages(path, course.languages) },
    openGraph: {
      type: "website",
      title: course.title,
      description,
      siteName: tenant.name,
      url: path,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: course.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function CoursePage({ params }: PageProps) {
  const { id } = await params;
  const [result, authenticated, copy, locale, tenant, origin] = await Promise.all([
    getCourse(id),
    hasSession(),
    getCopy(),
    getLocale(),
    getTenantProfile(),
    getSiteOrigin(),
  ]);

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-4">
        <ErrorState
          title={result.status === 404 ? copy.course.notFound : copy.course.errorTitle}
          detail={result.status === 404 ? undefined : result.message}
        />
        <Link href="/courses" className="flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline">
          <span aria-hidden="true" className="inline-block rtl:rotate-180">
            ←
          </span>{" "}
          {copy.course.backToCatalogue}
        </Link>
      </div>
    );
  }

  const course = result.data;
  const jsonLd = courseJsonLd({
    name: course.title,
    description: course.description ?? course.subtitle,
    url: origin ? absoluteUrl(origin, `/courses/${encodeURIComponent(course.id)}`) : `/courses/${encodeURIComponent(course.id)}`,
    imageUrl: safeUrl(course.coverImageUrl),
    providerName: tenant.name,
    price: course.price,
    currency: course.currency,
    language: course.language,
    instructors: course.instructors.map((instructor) => instructor.name),
  });

  return (
    <article className="pb-24 lg:pb-0">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <CourseHero course={course} copy={copy} />
        <aside
          id="enroll"
          aria-label={copy.enroll.cta}
          className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-10 lg:self-start lg:pt-8 lg:sticky lg:top-20"
        >
          <EnrollCard course={course} copy={copy} authenticated={authenticated} />
        </aside>
        <div className="mt-8 flex flex-col gap-10 lg:col-start-1">
          <LearnBox modules={course.syllabus} objectives={course.learningObjectives} title={copy.vitrine.landing.learnTitle} />
          <CourseContent course={course} />
          <CourseRequirements course={course} copy={copy} />
          {course.description && <ExpandableDescription text={course.description} title={copy.course.about} />}
          <CourseInstructors course={course} copy={copy} />
          <CourseSessions course={course} copy={copy} locale={locale} />
          <ReviewsSection courseId={course.id} />
          <ReviewForm courseId={course.id} authenticated={authenticated} />
        </div>
      </div>
      <MobileBuyBar course={course} authenticated={authenticated} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
    </article>
  );
}
