import { Search } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getCatalogue } from "@/features/catalogue/api/catalogue.server";
import { ContinueLearning } from "@/features/catalogue/components/ContinueLearning";
import { CAROUSEL_ITEM_CLASS, CourseCard } from "@/features/catalogue/components/CourseCard";
import { CourseCarousel } from "@/features/catalogue/components/CourseCarousel";
import { RecommendedRow } from "@/features/catalogue/components/RecommendedRow";
import { catalogueHref, parseCatalogueFilters } from "@/features/catalogue/lib/catalogue-filters";
import type { CatalogueCourse } from "@/features/catalogue/schemas/course.schema";
import { WelcomeBack } from "@/features/dashboard/components/WelcomeBack";
import { getTenantProfile } from "@/features/tenant/tenant.server";
import { getCopy } from "@/lib/i18n/server";
import type { Copy } from "@/lib/i18n/types";
import { hasSession } from "@/lib/session";
import { getSiteOrigin } from "@/lib/site-url.server";
import { CategoryName } from "@/components/CategoryName";
import { categoryName } from "@/lib/i18n/category";

const FEATURED_COUNT = 12;
const CATEGORY_ROWS = 6;
/** Une rangée n'apparaît que si la catégorie est assez fournie pour remplir le carrousel. */
const MIN_ROW_COURSES = 8;
const CATEGORY_ROW_COUNT = 10;

/** Image promotionnelle (Unsplash) utilisée quand l'entreprise n'a pas téléversé sa propre bannière. */
const DEFAULT_BANNER_URL =
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1800&h=700&q=75";

export async function generateMetadata(): Promise<Metadata> {
  const [copy, tenant, origin] = await Promise.all([
    getCopy(),
    getTenantProfile(),
    getSiteOrigin(),
  ]);
  const description = tenant.description ?? copy.vitrine.home.metaDescription(tenant.name);
  const title = copy.vitrine.home.welcome(tenant.name);
  const image = tenant.bannerUrl ?? tenant.logoUrl;
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: { absolute: `${tenant.name}` },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: tenant.name,
      url: "/",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}


/** Champ de recherche du bandeau : envoie vers /courses?q=. */
function HeroSearch({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <form action="/courses" method="get" role="search" className="relative mt-4">
      <label htmlFor="hero-q" className="sr-only">
        {label}
      </label>
      <input
        id="hero-q"
        type="search"
        name="q"
        maxLength={100}
        placeholder={placeholder}
        className="min-h-[48px] w-full rounded-full border border-ink/70 bg-card ps-12 pe-4 text-sm placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
      <button
        type="submit"
        aria-label={label}
        className="absolute inset-y-0 start-0 flex w-12 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>
    </form>
  );
}

/** Bandeau héro façon Udemy : grande image, carte de texte superposée (titre, sous-titre, recherche). */
function Hero({ name, description, bannerUrl, copy }: { name: string; description: string; bannerUrl: string; copy: Copy }) {
  return (
    <section aria-labelledby="home-title" className="relative">
      <div className="relative h-52 overflow-hidden rounded-lg bg-primary/10 sm:h-80 lg:h-96">
        <Image src={bannerUrl} alt="" fill unoptimized priority sizes="100vw" className="object-cover" />
      </div>
      <div className="relative z-10 -mt-10 mx-4 rounded-md bg-card p-5 shadow-lift sm:absolute sm:start-8 sm:top-1/2 sm:m-0 sm:w-[26rem] sm:-translate-y-1/2 sm:p-7">
        <h1 id="home-title" className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {copy.vitrine.home.welcome(name)}
        </h1>
        <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm text-subtle sm:text-base">{description}</p>
        <HeroSearch label={copy.shell.searchLabel} placeholder={copy.shell.searchPlaceholder} />
      </div>
    </section>
  );
}

interface RowProps {
  title: string;
  items: CatalogueCourse[];
  seeAllHref: string;
  seeAllLabel: string;
}

function CourseRowSection({ title, items, seeAllHref, seeAllLabel }: RowProps) {
  return (
    <CourseCarousel title={title} seeAll={{ href: seeAllHref, label: seeAllLabel }}>
      {items.map((course, index) => (
        <CourseCard key={course.id} course={course} priority={index < 4} className={CAROUSEL_ITEM_CLASS} />
      ))}
    </CourseCarousel>
  );
}

/** Rubriques de catégories (tuiles). */
function CategoryTiles({ categories, title }: { categories: { value: string; count: number }[]; title: string }) {
  const { filters } = parseCatalogueFilters({});
  return (
    <section aria-labelledby="categories-title" className="flex flex-col gap-4">
      <h2 id="categories-title" className="font-display text-xl font-bold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <li key={category.value}>
            <Link
              href={catalogueHref(filters, { category: category.value })}
              className="flex min-h-[64px] items-center justify-between gap-2 rounded-md border border-ink/60 bg-card px-4 py-3 text-sm font-bold hover:bg-canvas hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="min-w-0 break-words"><CategoryName value={category.value} /></span>
              <span className="shrink-0 text-xs font-normal text-subtle">{category.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Bloc d'appel à l'inscription. */
function CallToAction({ copy, authenticated }: { copy: Copy; authenticated: boolean }) {
  const t = copy.vitrine.home;
  return (
    <section aria-labelledby="cta-title" className="flex flex-col items-start gap-3 rounded-md bg-ink p-6 text-white sm:p-10">
      <h2 id="cta-title" className="font-display text-2xl font-bold tracking-tight">
        {t.ctaTitle}
      </h2>
      <p className="max-w-xl text-sm text-white/80">{t.ctaText}</p>
      <div className="flex flex-wrap gap-3">
        {authenticated ? (
          <Button asChild>
            <Link href="/my-learning">{t.ctaMyLearning}</Link>
          </Button>
        ) : (
          <>
            <Button asChild>
              <Link href="/register">{t.ctaRegister}</Link>
            </Button>
            <Button asChild variant="outline" className="border-white bg-transparent text-white hover:bg-white/10">
              <Link href="/login">{t.ctaLogin}</Link>
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

/** Accueil public (PUB-01) façon Udemy : héro, rangées horizontales par catégorie, rubriques, appel à l'inscription. */
export default async function HomePage() {
  const { filters: base } = parseCatalogueFilters({});
  // Accueil : tout est trié par popularité (et non par récence).
  const filters = { ...base, sort: "popular" as const };
  const [tenant, copy, authenticated, featured] = await Promise.all([
    getTenantProfile(),
    getCopy(),
    hasSession(),
    getCatalogue(filters, FEATURED_COUNT),
  ]);
  const t = copy.vitrine.home;
  // Les facettes sont triées par ordre alphabétique : l'accueil met en avant les catégories les mieux fournies.
  const categories = featured.ok ? featured.data.facets.categories.filter((c) => c.count >= MIN_ROW_COURSES).sort((a, b) => b.count - a.count) : [];
  const rows = await Promise.all(
    categories.slice(0, CATEGORY_ROWS).map(async (category) => {
      const result = await getCatalogue({ ...filters, category: category.value }, CATEGORY_ROW_COUNT);
      return { category: category.value, items: result.ok ? result.data.items : [] };
    }),
  );

  const popular = featured.ok ? featured.data.items : [];

  return (
    <div className="flex flex-col gap-12">
      {authenticated ? (
        <>
          <WelcomeBack />
          <ContinueLearning />
          {popular.length > 0 && (
            <RecommendedRow
              title={copy.shell.whatNext}
              subtitle={copy.shell.recommended}
              items={popular}
              seeAll={{ href: catalogueHref(base, { sort: "popular" }), label: t.seeAll }}
            />
          )}
        </>
      ) : (
        <Hero
          name={tenant.name}
          description={tenant.description ?? t.defaultIntro}
          bannerUrl={tenant.bannerUrl ?? DEFAULT_BANNER_URL}
          copy={copy}
        />
      )}
      {!authenticated && popular.length > 0 && (
        <CourseRowSection title={copy.shell.popularRow} items={popular} seeAllHref={catalogueHref(base, { sort: "popular" })} seeAllLabel={t.seeAll} />
      )}
      {rows
        .filter((row) => row.items.length > 0)
        .map((row) => (
          <CourseRowSection
            key={row.category}
            title={copy.shell.categoryRow(categoryName(copy, row.category))}
            items={row.items}
            seeAllHref={catalogueHref(filters, { category: row.category })}
            seeAllLabel={t.seeAll}
          />
        ))}
      {categories.length > 0 && <CategoryTiles categories={categories} title={copy.shell.topCategories} />}
      <CallToAction copy={copy} authenticated={authenticated} />
    </div>
  );
}
