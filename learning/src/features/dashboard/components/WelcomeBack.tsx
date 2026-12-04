"use client";

import { ProfileAvatar } from "@/features/profile/components/ProfileAvatar";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useCopy } from "@/lib/i18n/client";

/** Bloc d'accueil de l'apprenant connecté : grand avatar à initiales et « Bon retour, prénom ». */
export function WelcomeBack() {
  const copy = useCopy();
  const { data } = useProfile();
  const firstName = data?.firstName?.trim();
  return (
    <section aria-labelledby="welcome-back-title" className="flex items-center gap-4 sm:gap-5">
      <ProfileAvatar className="h-16 w-16 sm:h-20 sm:w-20" textClassName="text-2xl sm:text-3xl" />
      <div className="min-w-0">
        <h1 id="welcome-back-title" className="break-words font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {firstName ? copy.shell.welcomeBack(firstName) : copy.shell.startLearning}
        </h1>
      </div>
    </section>
  );
}
