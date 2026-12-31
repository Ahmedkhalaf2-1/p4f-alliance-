"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "./cn";
import { useLang } from "@/components/site/LangScope";

type Props = {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  /** Sticky actions under the scrolling body (Apply / Reset …). */
  footer?: React.ReactNode;
  /** On desktop open as a centred dialog instead of a bottom sheet. */
  modalOnDesktop?: boolean;
  className?: string;
  bodyClassName?: string;
  closeLabel?: string;
};

const CLOSE_MS = 240;
let locks = 0;

/**
 * Native-style bottom sheet built on <dialog>: the browser handles the focus trap, Escape and the
 * inert page; this adds the slide-up, a blurred shade (tap to dismiss), a drag handle with
 * swipe-down to dismiss, page scroll locking and focus return to the opener.
 */
export function Sheet({ open, onClose, title, children, footer, modalOnDesktop = true, className, bodyClassName, closeLabel }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const [state, setState] = useState<"open" | "closed">("closed");
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (!d.open) {
        opener.current = document.activeElement as HTMLElement | null;
        d.showModal();
        if (locks++ === 0) document.documentElement.style.overflow = "hidden";
      }
      // Two frames so the closed transform is painted before the transition starts.
      let raf2 = 0;
      const raf = requestAnimationFrame(() => (raf2 = requestAnimationFrame(() => setState("open"))));
      return () => {
        cancelAnimationFrame(raf);
        cancelAnimationFrame(raf2);
      };
    }
    if (!d.open) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = setTimeout(() => setState("closed"), 0);
    const t = setTimeout(
      () => {
        d.close();
        if (--locks <= 0) {
          locks = 0;
          document.documentElement.style.overflow = "";
        }
        d.style.removeProperty("--drag");
        opener.current?.focus?.({ preventScroll: true });
      },
      reduce ? 0 : CLOSE_MS,
    );
    return () => {
      clearTimeout(t0);
      clearTimeout(t);
    };
  }, [open]);

  // Unmounting while open (route change) must not leave the page locked.
  useEffect(
    () => () => {
      if (ref.current?.open) {
        if (--locks <= 0) {
          locks = 0;
          document.documentElement.style.overflow = "";
        }
      }
    },
    [],
  );

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,a,input,select,textarea")) return;
    drag.current = { y: e.clientY, t: e.timeStamp, dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    ref.current?.setAttribute("data-dragging", "");
  }
  function onPointerMove(e: React.PointerEvent) {
    const g = drag.current;
    if (!g) return;
    g.dy = Math.max(0, e.clientY - g.y);
    ref.current?.style.setProperty("--drag", `${g.dy}px`);
  }
  function onPointerUp(e: React.PointerEvent) {
    const g = drag.current;
    drag.current = null;
    const d = ref.current;
    if (!g || !d) return;
    d.removeAttribute("data-dragging");
    const speed = g.dy / Math.max(1, e.timeStamp - g.t);
    if (g.dy > 90 || (g.dy > 24 && speed > 0.6)) onClose();
    else d.style.setProperty("--drag", "0px");
  }

  return (
    <dialog
      ref={ref}
      data-state={state}
      aria-labelledby={titleId}
      dir={ar ? "rtl" : "ltr"}
      lang={lang}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={cn(
        "fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-text backdrop:bg-transparent",
        modalOnDesktop && "sheet-modal lg:open:grid lg:open:place-items-center",
      )}
    >
      <div aria-hidden onClick={onClose} className="sheet-shade absolute inset-0 touch-none bg-[#010911]/70 backdrop-blur-[4px]" />
      <div
        className={cn(
          "sheet-panel absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[22px] border-t border-[#365260] bg-[#081a26] shadow-[0_-24px_60px_-20px_rgba(0,0,0,0.9)]",
          modalOnDesktop && "lg:relative lg:inset-auto lg:max-h-[85dvh] lg:w-[min(92vw,520px)] lg:rounded-2xl lg:border",
          className,
        )}
      >
        <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className={cn("shrink-0 touch-none cursor-grab select-none active:cursor-grabbing", modalOnDesktop && "lg:cursor-auto")}>
          <span aria-hidden className={cn("mx-auto mt-2 block h-[5px] w-10 rounded-full bg-white/20", modalOnDesktop && "lg:hidden")} />
          <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-2 lg:px-5 lg:pt-4">
            <h2 id={titleId} className="m-title min-w-0 text-[1.5rem] text-white lg:font-display lg:text-lg lg:font-extrabold lg:normal-case lg:not-italic">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label={closeLabel ?? (ar ? "إغلاق" : "Close")} className="press -me-2 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-white/5 hover:text-white">
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 lg:px-5", !footer && "pb-[max(16px,env(safe-area-inset-bottom))]", bodyClassName)}>{children}</div>
        {footer && <div className="shrink-0 border-t border-white/[0.06] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:px-5">{footer}</div>}
      </div>
    </dialog>
  );
}
