"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Animates a pre-formatted value ("2.39B", "98/99", "24.37M") by counting its
 * leading number up from zero once it scrolls into view. Server HTML contains
 * the final text, so nothing is lost without JS.
 */
export function CountUp({ value, duration = 1100 }: { value: string; duration?: number }) {
  const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    if (!m || reduce || !ref.current) return;
    const [, pre, num, post] = m;
    const target = Number(num);
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setText(`${pre}${(target * eased).toFixed(decimals)}${post}`);
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {text}
    </span>
  );
}
