"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryDTO } from "@/lib/content";

export function GalleryGrid({ images }: { images: GalleryDTO[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i == null ? i : (i + d + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (index == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, close, step]);

  const current = index == null ? null : images[index];
  // Swipe left/right in the viewer on touch screens.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };
  useEffect(() => {
    if (index == null) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [index]);

  return (
    <>
      <ul className="columns-2 gap-2 sm:gap-4 lg:columns-3">
        {images.map((img, i) => (
          <li key={img.id} className="mb-2 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden rounded-xl border border-metal bg-surface text-left"
              aria-label={`Open ${img.title}`}
            >
              <Image
                src={img.imageUrl}
                alt={img.title}
                width={800}
                height={600}
                unoptimized
                loading="lazy"
                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4">
                <span className="block truncate font-display text-[0.85rem] font-bold text-text sm:text-lg">{img.title}</span>
                {img.caption && <span className="hidden text-xs text-muted sm:block">{img.caption}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal
            aria-label={current.title}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <motion.figure
              key={current.id}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative max-h-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={current.imageUrl}
                alt={current.title}
                width={1600}
                height={1000}
                unoptimized
                className="max-h-[80vh] w-auto object-contain"
              />
              <figcaption className="mt-3 text-center">
                <span className="font-display text-lg font-bold text-text">{current.title}</span>
                {current.caption && <span className="block text-sm text-muted">{current.caption}</span>}
              </figcaption>
            </motion.figure>
            <button type="button" onClick={close} aria-label="Close" className="absolute end-4 top-[max(1rem,env(safe-area-inset-top))] grid size-11 place-items-center rounded-lg bg-metal text-text hover:bg-accent hover:text-[#001314]">
              <X className="size-5" />
            </button>
            {images.length > 1 && (
              <>
                <button type="button" onClick={(e) => (e.stopPropagation(), step(-1))} aria-label="Previous" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg bg-metal text-text hover:bg-accent hover:text-[#001314]">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={(e) => (e.stopPropagation(), step(1))} aria-label="Next" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg bg-metal text-text hover:bg-accent hover:text-[#001314]">
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
