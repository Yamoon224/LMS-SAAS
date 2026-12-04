"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { CoursePrice } from "@/features/catalogue/components/CourseMeta";
import type { CourseDetail } from "@/features/catalogue/schemas/course.schema";
import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import { useCopy } from "@/lib/i18n/client";

/**
 * Barre d'achat fixe (mobile) : prix + bouton. Masquée tant que la carte d'inscription est visible.
 * Le bouton mène à la carte (ancre #enroll) ou, si déjà inscrit, au cours.
 */
export function MobileBuyBar({ course, authenticated }: { course: CourseDetail; authenticated: boolean }) {
  const copy = useCopy();
  const enrollments = useMyEnrollments(authenticated);
  const existing = enrollments.data?.find((e) => e.courseId === course.id);
  const [cardVisible, setCardVisible] = useState(false);

  useEffect(() => {
    const card = document.getElementById("enroll");
    if (!card || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setCardVisible(entry?.isIntersecting ?? false));
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  if (cardVisible) return null;

  let label = course.price === 0 ? copy.enroll.ctaFree : copy.enroll.cta;
  if (!authenticated) label = copy.enroll.loginToEnroll;
  if (existing) label = copy.enroll.goToCourse;
  const href = existing ? `/my-learning/${existing.id}` : "#enroll";

  return (
    <div
      className={`fixed inset-x-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 py-3 shadow-lift lg:hidden ${
        authenticated ? "bottom-[calc(56px+env(safe-area-inset-bottom))]" : "bottom-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      }`}
    >
      <CoursePrice course={course} />
      <Button asChild size="lg" className="shrink-0">
        <Link href={href}>{label}</Link>
      </Button>
    </div>
  );
}
