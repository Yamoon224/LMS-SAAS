import { ownProfileSchema } from "../schemas/profile.schema";
import type { OwnProfile, ProfileFormValues } from "../schemas/profile.schema";

import { apiClient } from "@/lib/api-client";

/** GET /business/account/me : profil du compte connecté (identité issue du jeton). */
export async function fetchOwnProfile(): Promise<OwnProfile> {
  return ownProfileSchema.parse(await apiClient.get<unknown>("/business/account/me"));
}

/** PATCH /business/account/me : bio et photo ; une valeur vide les efface (null côté API). */
export async function saveOwnProfile(values: ProfileFormValues): Promise<OwnProfile> {
  return ownProfileSchema.parse(
    await apiClient.patch<unknown, { bio: string | null; avatarUrl: string | null }>("/business/account/me", {
      bio: values.bio.trim() === "" ? null : values.bio.trim(),
      avatarUrl: values.avatarUrl === "" ? null : values.avatarUrl,
    }),
  );
}
