"use client";

import { Heart, Search, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CategoriesMenu, MyLearningMenu } from "./HeaderMenus";
import { HeaderSearch } from "./HeaderSearch";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { TenantLogo } from "./TenantLogo";

import { Button } from "@/components/ui/button";
import { UserMenu } from "@/features/auth/components/UserMenu";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { useCopy } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/locales";

interface SiteHeaderProps {
  tenantName: string;
  logoUrl?: string | null;
  authenticated: boolean;
  locales: Locale[];
  /** Catégories (facettes du catalogue) proposées au méga-menu. */
  categories?: string[];
}

/** En-tête façon Udemy : logo, catégories, recherche centrale, apprentissage, notifications, compte. */
export function SiteHeader({ tenantName, logoUrl = null, authenticated, locales, categories = [] }: SiteHeaderProps) {
  const copy = useCopy();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <MobileMenu tenantName={tenantName} logoUrl={logoUrl} authenticated={authenticated} categories={categories} />
        <Link href="/" className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-lg">
          <TenantLogo name={tenantName} logoUrl={logoUrl} />
          <span className="hidden min-w-0 max-w-[10rem] truncate font-display text-base font-bold tracking-tight sm:block">{tenantName}</span>
        </Link>

        <nav aria-label={copy.nav.main} className="hidden shrink-0 items-center lg:flex">
          <CategoriesMenu categories={categories} />
        </nav>

        <HeaderSearch className="mx-1 hidden flex-1 md:block lg:mx-3" />
        <div className="flex-1 md:hidden" />

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-expanded={searchOpen}
            aria-label={searchOpen ? copy.shell.closeSearch : copy.shell.openSearch}
            onClick={() => setSearchOpen(!searchOpen)}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          >
            {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
          </button>
          {authenticated && (
            <div className="hidden lg:block">
              <MyLearningMenu />
            </div>
          )}
          {authenticated && (
            <Link
              href="/wishlist"
              aria-label={copy.nav.wishlist}
              className="hidden h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
          {authenticated ? (
            <>
              <NotificationBell />
              <LanguageSwitcher locales={locales} />
              <UserMenu />
            </>
          ) : (
            <div className="flex items-center gap-2">
              <LanguageSwitcher locales={locales} />
              <Button asChild size="sm" variant="outline">
                <Link href="/login">{copy.nav.login}</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register">{copy.shell.signup}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
      {categories.length > 0 && (
        <nav aria-label={copy.shell.categoriesNav} className="hidden border-t border-line lg:block">
          <ul className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto [&>li:first-child]:ms-auto [&>li:last-child]:me-auto px-4 [scrollbar-width:thin] sm:px-6">
            {categories.slice(0, 14).map((category) => (
              <li key={category} className="shrink-0">
                <Link
                  href={`/courses?category=${encodeURIComponent(category)}`}
                  className="flex min-h-[44px] items-center whitespace-nowrap rounded-md px-3 text-sm text-ink hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {searchOpen && (
        <div className="border-t border-line px-4 py-3 md:hidden">
          <HeaderSearch focusOnMount />
        </div>
      )}
    </header>
  );
}
