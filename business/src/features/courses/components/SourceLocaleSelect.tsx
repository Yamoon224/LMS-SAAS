"use client";

import { SearchableSelect } from "@/components/ui/searchable-select";
import { useEnabledLanguages } from "@/features/ai-translation/hooks/useAiTranslation";

/** Repli si la liste des langues activées est indisponible. */
const FALLBACK_LANGUAGES = [
  { code: "fr", nativeName: "Français" },
  { code: "en", nativeName: "English" },
  { code: "es", nativeName: "Español" },
  { code: "pt", nativeName: "Português" },
  { code: "ar", nativeName: "العربية" },
];

interface SourceLocaleSelectProps {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  invalid?: boolean;
}

/** Langue source d'une formation : langues activées pour l'entreprise (GET /business/languages), avec recherche. */
export function SourceLocaleSelect({ id, value, onValueChange, invalid }: SourceLocaleSelectProps) {
  const languages = useEnabledLanguages();
  const source = languages.data && languages.data.length > 0 ? languages.data : FALLBACK_LANGUAGES;
  const options = source.map((language) => ({
    value: language.code,
    label: `${language.nativeName} (${language.code})`,
  }));

  return (
    <SearchableSelect
      id={id}
      value={value}
      onValueChange={onValueChange}
      options={options}
      placeholder="Choisir une langue"
      searchPlaceholder="Rechercher une langue…"
      invalid={invalid}
    />
  );
}
