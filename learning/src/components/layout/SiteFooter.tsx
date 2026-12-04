import Link from "next/link";

import { TenantLogo } from "./TenantLogo";

import { LEGAL_PAGES } from "@/features/legal/legal-pages";
import { getCopy } from "@/lib/i18n/server";

const linkClass = "flex min-h-[44px] items-center text-sm text-white/80 hover:text-white hover:underline";
const headingClass = "text-sm font-bold text-white";

/** Pied de page sobre et sombre : colonnes de liens + mention du tenant. */
export async function SiteFooter({ tenantName, logoUrl = null }: { tenantName: string; logoUrl?: string | null }) {
  const copy = await getCopy();
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="flex items-start gap-3 lg:col-span-2">
          <TenantLogo name={tenantName} logoUrl={logoUrl} />
          <p className="font-display text-lg font-bold">{tenantName}</p>
        </div>
        <nav aria-label={copy.shell.footerExplore}>
          <h2 className={headingClass}>{copy.shell.footerExplore}</h2>
          <ul className="mt-2">
            <li>
              <Link href="/courses" className={linkClass}>
                {copy.nav.catalogue}
              </Link>
            </li>
            <li>
              <Link href="/verify" className={linkClass}>
                {copy.footer.verify}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={copy.shell.footerLegal}>
          <h2 className={headingClass}>{copy.shell.footerLegal}</h2>
          <ul className="mt-2">
            {LEGAL_PAGES.map((page) => (
              <li key={page.slug}>
                <Link href={`/legal/${page.slug}`} className={linkClass}>
                  {copy.legal.pages[page.slug] ?? page.slug}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {tenantName}. {copy.footer.rights}
          </p>
          <p>{copy.footer.poweredBy}</p>
        </div>
      </div>
    </footer>
  );
}
