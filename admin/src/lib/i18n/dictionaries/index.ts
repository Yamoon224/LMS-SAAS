import type { Locale } from "../locales";

import { ar } from "./ar";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import type { Dictionary } from "./fr";
import { pt } from "./pt";
import { ru } from "./ru";
import { tr } from "./tr";
import { zh } from "./zh";

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = { fr, en, es, pt, ar, zh, ru, tr };
