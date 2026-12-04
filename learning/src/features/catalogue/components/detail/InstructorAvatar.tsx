import Image from "next/image";

import { initials } from "./landing";

import { safeUrl } from "@/lib/url";
import { cn } from "@/lib/utils";

/** Avatar rond du formateur : photo si l'API en fournit une (URL http(s) validée), sinon ses initiales. Décoratif. */
export function InstructorAvatar({
  name,
  avatarUrl,
  className,
}: {
  name: string;
  avatarUrl?: string | null;
  className: string;
}) {
  const src = safeUrl(avatarUrl);
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={128}
        height={128}
        unoptimized
        className={cn("shrink-0 rounded-full bg-ink object-cover", className)}
      />
    );
  }
  return (
    <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-white", className)}>
      {initials(name)}
    </span>
  );
}
