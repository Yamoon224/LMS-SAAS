import { z } from "zod";

export const BIO_MAX_LENGTH = 1000;

/** GET/PATCH /business/account/me (backend/.../users/application/get-own-profile.use-case.ts). */
export const ownProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  bio: z.string().nullish(),
  avatarUrl: z.string().nullish(),
});
export type OwnProfile = z.infer<typeof ownProfileSchema>;

/** Photo : URL https (http toléré en local), comme le contrôle serveur ; vide = retirer. */
export const profileFormSchema = z.object({
  bio: z.string().max(BIO_MAX_LENGTH, `La bio ne peut pas dépasser ${BIO_MAX_LENGTH} caractères.`),
  avatarUrl: z
    .string()
    .trim()
    .max(600, "L’adresse de la photo est trop longue.")
    .refine((value) => {
      if (value === "") return true;
      try {
        const url = new URL(value);
        return url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname));
      } catch {
        return false;
      }
    }, "La photo doit être une URL https:// valide."),
});
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
