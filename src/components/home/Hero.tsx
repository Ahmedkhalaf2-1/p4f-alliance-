import { Crown, Gift, Users } from "lucide-react";
import { Bi } from "@/components/site/LangScope";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/** Gold laurel branch (mirrored for the right side). */
function Laurel({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 40" aria-hidden className="hidden h-10 w-6 shrink-0 text-gold lg:block" style={flip ? { transform: "scaleX(-1)" } : undefined}>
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
          className={`absolute inset-0 -z-10 size-full object-cover object-[50%_14%] md:object-[50%_32%] ${video ? "" : "hero-drift"}`}
        />
      </picture>
      {/* Background video over the photo; the responsive photo stays visible until the first frame and is the
          no-JS and reduced-motion fallback. Portrait screens frame the dragon's head (right of centre in the clip). */}
      {video && (
        <video
          aria-hidden
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="hero-video fade-in absolute inset-0 -z-10 size-full object-cover object-[78%_30%] md:object-[60%_35%] lg:object-[50%_40%]"
        >
          <source src={video} type="video/mp4" />
        </video>
      )}
      {/* Readability: phones/tablets fade the bottom edge; desktop darkens the typography side. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(transparent_26%,rgb(3_14_22/0.5)_55%,var(--color-bg)_99%)] lg:bg-transparent lg:bg-gradient-to-r lg:from-bg/85 lg:via-bg/35 lg:via-40% lg:to-transparent lg:to-60%" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-24 bg-gradient-to-t from-bg/80 to-transparent lg:block" />
      {/* Atmosphere: soft turquoise light behind the type and a cool rim from the dragon side. */}
      <div aria-hidden className="fade-in absolute inset-0 -z-10 hidden bg-[radial-gradient(40%_55%_at_18%_55%,rgb(0_229_212/0.10),transparent_70%),radial-gradient(35%_45%_at_80%_20%,rgb(54_255_240/0.07),transparent_70%)] lg:block" />

      <Container className="ar-rtl flex min-h-[clamp(330px,94vw,392px)] flex-col justify-end pt-14 pb-4 md:min-h-[460px] md:pb-8 lg:h-[clamp(480px,39vw,620px)] lg:min-h-0 lg:justify-center lg:py-0">
        <div className="max-w-[640px]">
          {rank != null && (
            <p className="rise flex items-center gap-1.5 lg:gap-3">
              <Laurel />
              <Crown className="size-4 text-gold drop-shadow-[0_1px_4px_#000] lg:hidden" aria-hidden />
              <span className="text-[0.68rem] font-bold tracking-[0.12em] text-gold uppercase max-lg:[text-shadow:0_1px_4px_#000] lg:esports lg:text-xl lg:tracking-[0.12em] lg:normal-case">
                <span className="lang-en">#{rank} IN ALLIANCE POWER</span>
                <span className="lang-ar" lang="ar">
                  رقم {rank} في قوة التحالف
                </span>
              </span>
              <Laurel flip />
            </p>
          )}
          <h1 id="hero-title" className="rise rise-1 esports mt-1 text-[clamp(3.25rem,15vw,4.25rem)] leading-[0.92] text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)] md:text-[5.25rem] lg:mt-1.5 lg:text-[clamp(4.5rem,8.8vw,8.4rem)] lg:drop-shadow-[0_6px_24px_rgba(0,0,0,0.6)]">
            PLAY<span className="text-accent-2 drop-shadow-[0_0_28px_rgb(54_255_240/0.45)]">4</span>FUN
          </h1>
          <Bi as="p" en={tagline} ar={/all languages/i.test(tagline) ? "تحالف واحد. كل اللغات." : null} className="rise rise-2 mt-1 text-[0.95rem] font-semibold text-[#e7f2f6] lg:mt-2 lg:font-display lg:text-[clamp(1.5rem,2.3vw,2.25rem)] lg:leading-snug lg:font-bold lg:text-white/95" />
          <div className="rise rise-3 mt-4 grid grid-cols-2 gap-2.5 md:max-w-[460px] lg:mt-8 lg:flex lg:max-w-none lg:flex-wrap lg:gap-5">
            <ButtonLink href="/members" size="md" icon={<Users className="size-[18px] lg:hidden" />} className="max-lg:px-3 max-lg:text-[0.9rem] lg:h-14 lg:min-w-[15rem] lg:px-8 lg:text-lg">
              <Bi as="span" en="Meet the team" ar="قابل الفريق" />
            </ButtonLink>
            <ButtonLink href="/gift-codes" size="md" variant="outline" icon={<Gift className="size-[18px] text-accent lg:size-6" />} className="max-lg:border max-lg:border-[#294452] max-lg:bg-[#0d202c]/90 max-lg:px-3 max-lg:text-[0.9rem] lg:h-14 lg:min-w-[13.5rem] lg:px-8 lg:text-lg">
              <Bi as="span" en="Gift codes" ar="أكواد الهدايا" />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
