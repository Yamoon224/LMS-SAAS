"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** Bandeau « Mon apprentissage » : titre et onglets (cours, terminés, certificats, achats), état actif lu dans l'URL. */
export function LearningBanner() {
  const copy = useCopy();
  const t = copy.learning.library;
  const pathname = usePathname();
  const filter = useSearchParams().get("filter");
  const onList = pathname === "/my-learning";
  const tabs = [
    { href: "/my-learning", label: t.tabAll, active: onList && filter !== "completed" },
    { href: "/my-learning?filter=completed", label: t.tabCompleted, active: onList && filter === "completed" },
    { href: "/certificates", label: t.tabCertificates, active: pathname.startsWith("/certificates") },
    { href: "/purchases", label: t.tabPurchases, active: pathname.startsWith("/purchases") },
    { href: "/wishlist", label: t.tabWishlist, active: pathname.startsWith("/wishlist") },
  ];

  return (
    <div className="mb-6 rounded-md bg-slate-900 text-white sm:mb-8">
      <div className="px-4 pt-6 sm:px-8 sm:pt-10">
        <h1 className="break-words font-display text-3xl font-bold tracking-tight sm:text-4xl">{copy.learning.title}</h1>
      </div>
      <nav aria-label={t.tabsLabel} className="mt-4 overflow-x-auto px-2 sm:mt-6 sm:px-6">
        <ul className="flex min-w-max gap-1">
          {tabs.map((tab) => (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={tab.active ? "page" : undefined}
                className={cn(
                  "flex min-h-[44px] items-center border-b-2 px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-4",
                  tab.active ? "border-white text-white" : "border-transparent text-slate-300 hover:text-white",
                )}
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
