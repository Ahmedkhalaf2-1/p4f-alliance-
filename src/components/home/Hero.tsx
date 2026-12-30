import { Gift } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/** Gold laurel branch (mirrored for the right side). */
function Laurel({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 40" aria-hidden className="h-8 w-5 shrink-0 text-gold sm:h-10 sm:w-6" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M17 38C8 32 5 22 8 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {[
        [8.6, 7, -40],
        [7.6, 12.5, -32],
        [7.4, 18, -24],
        [8.2, 23.5, -14],
        [10.2, 28.6, -4],
        [13.2, 33, 8],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse cx="-3.6" cy="0" rx="3.6" ry="1.5" fill="currentColor" />
          <ellipse cx="3.4" cy="-1.2" rx="3.2" ry="1.3" fill="currentColor" opacity=".85" transform="rotate(50)" />
        </g>
      ))}
    </svg>
  );
}

type Props = { rank: number | null; tagline: string; mobileImage: string | null; desktopImage: string; video?: string | null };

/**
 * Cinematic hero: the supplied P4F artwork (dragon + crimson banner) with
 * real HTML typography over the dark left side.
 */
export function Hero({ rank, tagline, mobileImage, desktopImage, video }: Props) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-bg">
      <picture>
        {mobileImage && <source media="(max-width: 767px)" srcSet={mobileImage} />}
        <img
          src={desktopImage}
          alt="A turquoise dragon rises over a rain-soaked prison wall beside the crimson P4F banner"
          fetchPriority="high"
          decoding="async"
          className={`absolute inset-0 -z-10 size-full object-cover object-[50%_18%] md:object-[50%_32%] ${video ? "" : "hero-drift"}`}
        />
      </picture>
      {/* Background video over the photo; the photo stays as poster, no-JS and reduced-motion fallback. */}
      {video && (
        <video
          aria-hidden
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={desktopImage}
          className="hero-video fade-in absolute inset-0 -z-10 size-full object-cover object-[50%_40%]"
        >
          <source src={video} type="video/mp4" />
        </video>
      )}
      {/* Readability: darken only the typography side and the bottom edge. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-bg via-bg/45 to-transparent md:bg-gradient-to-r md:from-bg/85 md:via-bg/35 md:via-40% md:to-transparent md:to-60%" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-bg/80 to-transparent" />
      {/* Atmosphere: soft turquoise light behind the type and a cool rim from the dragon side. */}
      <div aria-hidden className="fade-in absolute inset-0 -z-10 bg-[radial-gradient(40%_55%_at_18%_55%,rgb(0_229_212/0.10),transparent_70%),radial-gradient(35%_45%_at_80%_20%,rgb(54_255_240/0.07),transparent_70%)]" />

      <Container className="flex min-h-[560px] flex-col justify-end pt-24 pb-9 md:h-[clamp(480px,39vw,620px)] md:min-h-0 md:justify-center md:py-0">
        <div className="max-w-[640px]">
          {rank != null && (
            <p className="rise flex items-center gap-2.5 sm:gap-3">
              <Laurel />
              <span className="esports text-base tracking-[0.12em] text-gold sm:text-xl">#{rank} IN ALLIANCE POWER</span>
              <Laurel flip />
            </p>
          )}
          <h1 id="hero-title" className="rise rise-1 esports mt-1.5 text-[clamp(3.6rem,15vw,5rem)] leading-[0.92] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)] sm:text-[clamp(4.5rem,8.8vw,8.4rem)]">
            PLAY<span className="text-accent-2 drop-shadow-[0_0_28px_rgb(54_255_240/0.45)]">4</span>FUN
          </h1>
          <p className="rise rise-2 mt-2 font-display text-[1.35rem] leading-snug font-bold text-white/95 sm:text-[clamp(1.5rem,2.3vw,2.25rem)]">{tagline}</p>
          <div className="rise rise-3 mt-6 flex flex-wrap gap-3 sm:mt-8 sm:gap-5">
            <ButtonLink href="/members" size="lg" className="min-w-[11.5rem] sm:min-w-[15rem]">
              Meet the team
            </ButtonLink>
            <ButtonLink href="/gift-codes" size="lg" variant="outline" icon={<Gift className="size-5 text-accent sm:size-6" />} className="min-w-[10rem] sm:min-w-[13.5rem]">
              Gift codes
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
