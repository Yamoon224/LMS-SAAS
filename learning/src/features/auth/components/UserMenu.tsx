"use client";

import { Award, BookOpen, Bell, Heart, LogOut, Receipt, Settings } from "lucide-react";
import { useRouter } from "next/navigation";

import { logout } from "../api/auth.api";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProfileAvatar } from "@/features/profile/components/ProfileAvatar";
import { useCopy } from "@/lib/i18n/client";

/** Menu profil : raccourcis + déconnexion (révocation du refresh token côté serveur). */
export function UserMenu() {
  const copy = useCopy();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    // Navigation complète vers la vitrine de l'entreprise (racine) : l'état client (session, requêtes) est réinitialisé.
    window.location.assign("/");
  }

  const links = [
    { href: "/my-learning", label: copy.nav.myLearning, icon: BookOpen },
    { href: "/wishlist", label: copy.nav.wishlist, icon: Heart },
    { href: "/certificates", label: copy.nav.certificates, icon: Award },
    { href: "/purchases", label: copy.purchases.title, icon: Receipt },
    { href: "/notifications", label: copy.nav.notifications, icon: Bell },
    { href: "/profile", label: copy.profile.title, icon: Settings },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={copy.nav.account}
        className="flex h-[44px] w-[44px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ProfileAvatar className="h-9 w-9" textClassName="text-xs" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {links.map(({ href, label, icon: Icon }) => (
          <DropdownMenuItem key={href} onSelect={() => router.push(href)}>
            <Icon className="h-4 w-4 text-subtle" aria-hidden="true" />
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void handleLogout()} className="text-red-700">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {copy.nav.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
