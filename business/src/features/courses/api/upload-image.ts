import { apiClient } from "@/lib/api-client";

/** POST /business/uploads/images (permission courses.manage) : renvoie l'adresse publique de l'image enregistrée. */
export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const result = await apiClient.post<{ url: string }, FormData>("/business/uploads/images", body);
  return result.url;
}
