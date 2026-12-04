"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Drawer } from "./Drawer";
import { TenantLogo } from "./TenantLogo";

import { useCopy } from "@/lib/i18n/client";
import { CategoryName } from "@/components/CategoryName";

interface MobileMenuProps {
  tenantName: string;
  logoUrl: string | null;
  authenticated: boolean;
  categories: string[];
}

const rowClass = "flex min-h-[44px] items-center rounded-md px-4 text-sm font-medium hover:bg-ink/5";

/** Menu burger mobile : tiroir avec compte, apprentissage et catégories. */
export function MobileMenu({ tenantName, logoUrl, authenticated, categories }: MobileMenuProps) {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={copy.shell.openMenu}
        aria-haspopup="dialog"
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>
      <Drawer open={open} onClose={close} title={tenantName}>
        <nav aria-label={copy.nav.mobile} className="flex flex-col gap-1 p-2">
          <div className="flex items-center gap-2 px-4 py-2">
            <TenantLogo name={tenantName} logoUrl={logoUrl} />
          </div>
          {authenticated ? (
            <>
              <Link href="/my-learning" onClick={close} className={rowClass}>{copy.nav.myLearning}</Link>
              <Link href="/wishlist" onClick={close} className={rowClass}>{copy.nav.wishlist}</Link>
              <Link href="/certificates" onClick={close} className={rowClass}>{copy.nav.certificates}</Link>
              <Link href="/notifications" onClick={close} className={rowClass}>{copy.nav.notifications}</Link>
            </>
          ) : (
            <>
              <Link href="/login" onClick={close} className={rowClass}>{copy.nav.login}</Link>
              <Link href="/register" onClick={close} className={`${rowClass} text-primary`}>{copy.shell.signup}</Link>
            </>
          )}
          <p className="mt-2 border-t border-line px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-subtle">
            {copy.shell.categories}
          </p>
          <Link href="/courses" onClick={close} className={rowClass}>{copy.shell.allCategories}</Link>
          {categories.map((category) => (
            <Link key={category} onClick={close} href={`/courses?category=${encodeURIComponent(category)}`} className={rowClass}>
              <CategoryName value={category} />
            </Link>
          ))}
        </nav>
      </Drawer>
    </>
  );
}
