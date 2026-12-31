import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { cn } from "@/components/ui/cn";
import { Bi } from "./LangScope";

/**
 * Full-width cinematic page banner: turquoise "LANDS OF JAIL" kicker and a heavy italic title over the
 * page's own artwork. Without artwork it falls back to a plain dark atmosphere (no fake illustration).
 */
export function BannerHero({ title, titleAr, image, position = "70% 50%", children, className }: { title: string; titleAr?: string; image: string | null; position?: string; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("relative isolate overflow-hidden bg-bg", className)}>
      {image ? (
        <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover" style={{ objectPosition: position }} />
      ) : (
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(45%_80%_at_78%_30%,rgb(0_229_212/0.10),transparent_70%),linear-gradient(180deg,#061820,#030d13)]" />
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/70 via-35% to-transparent to-70% rtl:bg-gradient-to-l" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-bg to-transparent" />
      <Container className="ar-rtl flex min-h-[150px] flex-col justify-end py-4 sm:min-h-[220px] sm:justify-center sm:py-8 lg:min-h-[270px]">
        <p className="esports text-[0.72rem] tracking-[0.2em] text-accent lg:text-lg">LANDS OF JAIL</p>
        <Bi as="h1" en={title} ar={titleAr} className="esports mt-1 text-[2.3rem] leading-[0.95] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] md:text-[3.2rem] lg:text-[4rem]" />
        {children && <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-5 lg:gap-x-6 lg:gap-y-3">{children}</div>}
      </Container>
    </header>
  );
}
