import { computeBadges, entryLanguages } from "../domain/catalogue-query";
import type { CourseBadge } from "../domain/catalogue-query";

/** Formateur affiché sur une carte : identifiant et nom d'affichage uniquement (jamais d'e-mail). */
export interface PublicCourseInstructor {
  id: string;
  name: string;
}

/** Carte de formation du catalogue : liste blanche des champs publics (jamais de donnée interne). */
export interface PublicCourseCard {
  id: string;
  title: string;
  subtitle: string | null;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  type: string;
  category: string | null;
  level: string | null;
  estimatedDurationMinutes: number | null;
  coverImageUrl: string | null;
  /** Langue d'origine de la formation. */
  language: string;
  /** Langues lisibles : origine + traductions publiées et encore activées sur la plateforme. */
  languages: string[];
  publishedAt: Date | null;
  instructors: PublicCourseInstructor[];
  /** Inscrits avec accès actif ou terminé. */
  studentCount: number;
  ratingAverage: number | null;
  ratingCount: number;
  badges: CourseBadge[];
}

export interface PublicCourseSource {
  id: string;
  title: string;
  subtitle: string | null;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  type: string;
  category: string | null;
  level: string | null;
  estimatedDurationMinutes: number | null;
  coverImageUrl: string | null;
  sourceLocale: string;
  publishedAt: Date | null;
  instructorIds: readonly string[];
}

export interface PublicCardContext {
  /** Noms d'affichage des formateurs du tenant (les identifiants absents sont écartés). */
  nameById: ReadonlyMap<string, string>;
  /** Inscrits de toutes les formations publiées (référence du badge « Best-seller »). */
  studentCounts: ReadonlyMap<string, number>;
  /** Langues des traductions publiées ET activées (hors langue d'origine). */
  locales: readonly string[];
  studentCount?: number;
  ratingAverage?: number | null;
  ratingCount?: number;
  now: Date;
}

/** Carte publique d'une formation : liste blanche des champs (partagée par le catalogue et la page formateur). */
export function toPublicCard(course: PublicCourseSource, context: PublicCardContext): PublicCourseCard {
  return {
    id: course.id,
    title: course.title,
    subtitle: course.subtitle,
    price: course.price,
    compareAtPrice: course.compareAtPrice,
    currency: course.currency,
    type: course.type,
    category: course.category,
    level: course.level,
    estimatedDurationMinutes: course.estimatedDurationMinutes,
    coverImageUrl: course.coverImageUrl,
    language: course.sourceLocale,
    languages: entryLanguages({ sourceLocale: course.sourceLocale, locales: context.locales }),
    publishedAt: course.publishedAt,
    instructors: course.instructorIds.flatMap((id) => {
      const name = context.nameById.get(id);
      return name ? [{ id, name }] : [];
    }),
    studentCount: context.studentCount ?? 0,
    ratingAverage: context.ratingAverage ?? null,
    ratingCount: context.ratingCount ?? 0,
    badges: computeBadges(course, context.studentCounts, context.now),
  };
}
