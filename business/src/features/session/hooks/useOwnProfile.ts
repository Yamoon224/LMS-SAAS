import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchOwnProfile, saveOwnProfile } from "../api/profile.api";

export const ownProfileQueryKey = ["own-profile"] as const;

export function useOwnProfile() {
  return useQuery({ queryKey: ownProfileQueryKey, queryFn: fetchOwnProfile });
}

export function useSaveOwnProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Profil enregistré." },
    mutationFn: saveOwnProfile,
    onSuccess: (profile) => queryClient.setQueryData(ownProfileQueryKey, profile),
  });
}
