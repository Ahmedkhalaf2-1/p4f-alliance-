import Image from "next/image";
import { cn } from "@/components/ui/cn";

/** Default P4F dragon emblem (transparent, turquoise). */
export const DEFAULT_LOGO = "/images/logo/p4f-emblem.webp";

/**
 * Alliance emblem: the logo uploaded in admin when set, otherwise the P4F dragon emblem.
 */
export function Logo({ tag, logoUrl, className }: { tag: string; logoUrl?: string | null; className?: string }) {
  return (
    <span className={cn("relative block", className)}>
      <Image src={logoUrl || DEFAULT_LOGO} alt={`${tag} logo`} fill unoptimized sizes="200px" className="object-contain" />
    </span>
  );
}

/** Drawn fallback mark, kept for places that need inline SVG. */
export function DragonMark({ className, label }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 96 64" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className}>
      <defs>
        <linearGradient id="dm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ffcf6" />
          <stop offset=".55" stopColor="#00e5e0" />
          <stop offset="1" stopColor="#00a7a4" />
        </linearGradient>
      </defs>
      <g fill="url(#dm-g)">
        {/* serpentine body coiling behind the head */}
        <path d="M8 44c6-14 20-22 34-20 6 1 9 4 12 7-6-2-12-2-17 0-9 4-14 12-23 17-3 2-6 1-6-4Z" opacity=".55" />
        <path d="M2 54c10 2 20-2 28-9 6-5 12-8 19-7-7 3-11 8-16 13-9 8-20 9-31 3Z" opacity=".35" />
        {/* mane */}
        <path d="M30 22c-4-6-3-12 1-17 0 6 3 9 7 11-3-6-2-11 2-15 0 7 4 11 9 13l-6 9Z" />
        {/* horns */}
        <path d="M44 17c2-7 7-12 14-14-4 4-6 8-7 13Z" />
        <path d="M50 19c4-5 9-7 15-7-5 2-8 5-10 9Z" opacity=".85" />
        {/* head + snout */}
        <path d="M36 26c4-7 12-10 21-9 8 1 14 4 20 7 5 2 10 3 15 3-3 3-8 4-13 4l-6 1c-4 1-7 2-11 2-8 0-15 1-20 5-3-4-6-8-6-13Z" />
        {/* lower jaw (open) */}
        <path d="M44 40c6-2 13-3 20-2 4 1 8 3 11 6-6-1-11-1-16 0-6 1-11 3-16 6-1-4-1-7 1-10Z" />
        {/* beard */}
        <path d="M42 44c-2 5-1 10 3 14-1-4 0-7 2-9 0 4 2 7 5 8-2-4-1-8 2-11Z" opacity=".8" />
      </g>
      {/* eye + mouth line */}
      <circle cx="60" cy="24" r="1.9" fill="#030c12" />
      <path d="M58 36c6 0 12 1 17 3" stroke="#030c12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* whiskers */}
      <path d="M80 29c6 4 9 10 8 17M76 31c3 6 3 12 0 18" stroke="#00e5e0" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}
