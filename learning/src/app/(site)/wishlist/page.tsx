import type { Metadata } from "next";

import { WishlistPage } from "@/features/wishlist/components/WishlistPage";
import { getCopy } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getCopy();
  return { title: copy.wishlist.title };
}

export default async function Page() {
  const copy = await getCopy();
  return (
    <>
      <h1 className="font-display text-2xl font-bold">{copy.wishlist.title}</h1>
      <p className="mb-6 mt-2 max-w-2xl text-sm text-subtle">{copy.wishlist.subtitle}</p>
      <WishlistPage />
    </>
  );
}
