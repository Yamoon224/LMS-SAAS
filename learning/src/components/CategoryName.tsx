"use client";

import { categoryName } from "@/lib/i18n/category";
import { useCopy } from "@/lib/i18n/client";

/** Nom de catégorie traduit dans la langue active. */
export function CategoryName({ value }: { value: string }) {
  return <>{categoryName(useCopy(), value)}</>;
}
