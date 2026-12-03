import { tenantSettingsSchema } from "../schemas/settings.schema";
import type {
  BrandingFormValues,
  ContactsFormValues,
  OfflinePaymentFormValues,
  PayoutAccountFormValues,
  TenantSettings,
} from "../schemas/settings.schema";

import { apiClient } from "@/lib/api-client";

async function uploadTo(path: string, file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  return (await apiClient.post<{ url: string }, FormData>(path, body)).url;
}

/** POST /business/uploads/logo (permission settings.manage, 2 Mo) : renvoie l'adresse publique du logo. */
export const uploadLogo = (file: File) => uploadTo("/business/uploads/logo", file);

/** POST /business/uploads/banner (permission settings.manage, 5 Mo) : renvoie l'adresse publique de la bannière. */
export const uploadBanner = (file: File) => uploadTo("/business/uploads/banner", file);

/** GET /business/settings (permission settings.manage) : compte de reversement MASQUÉ. */
export async function fetchSettings(): Promise<TenantSettings> {
  return tenantSettingsSchema.parse(await apiClient.get<unknown>("/business/settings"));
}

/** PUT /business/settings/branding - nom d'affichage, logo https, couleurs #RRGGBB (ENT-08). */
export async function saveBranding(values: BrandingFormValues): Promise<TenantSettings> {
  return tenantSettingsSchema.parse(
    await apiClient.put<unknown, BrandingFormValues>("/business/settings/branding", values),
  );
}

/** PUT /business/settings/contacts - contacts et informations légales (ENT-08). */
export async function saveContacts(values: ContactsFormValues): Promise<TenantSettings> {
  return tenantSettingsSchema.parse(
    await apiClient.put<unknown, ContactsFormValues>("/business/settings/contacts", values),
  );
}

/** PUT /business/settings/offline-payment - activation et instructions (ENT-12). */
export async function saveOfflinePayment(
  values: OfflinePaymentFormValues,
): Promise<TenantSettings> {
  return tenantSettingsSchema.parse(
    await apiClient.put<unknown, OfflinePaymentFormValues>(
      "/business/settings/offline-payment",
      values,
    ),
  );
}

/** PUT /business/settings/payout-account - mot de passe actuel exigé ; remet le compte à « non vérifié » (ENT-11). */
export async function savePayoutAccount(values: PayoutAccountFormValues): Promise<TenantSettings> {
  return tenantSettingsSchema.parse(
    await apiClient.put<unknown, PayoutAccountFormValues>(
      "/business/settings/payout-account",
      values,
    ),
  );
}
