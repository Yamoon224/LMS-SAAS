"use client";

import { UserRound } from "lucide-react";

import { useProfile } from "../hooks/useProfile";

import { cn } from "@/lib/utils";

/** Initiales (prénom + nom) ; vide si le profil n'est pas encore chargé. */
export function initialsOf(firstName?: string | null, lastName?: string | null): string {
  const letters = [firstName, lastName].map((part) => part?.trim().charAt(0) ?? "").join("");
  return letters.toLocaleUpperCase();
}

/** Pastille ronde à initiales du profil connecté (icône générique tant que le profil n'est pas chargé). */
export function ProfileAvatar({ className, textClassName }: { className?: string; textClassName?: string }) {
  const { data } = useProfile();
  const initials = initialsOf(data?.firstName, data?.lastName);
  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-white", className)}
    >
      {initials ? <span className={textClassName}>{initials}</span> : <UserRound className="h-1/2 w-1/2" />}
    </span>
  );
}
