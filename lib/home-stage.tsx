"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

/** Marks a homepage section as a stop in the GPU's choreography, in order. */
export const STAGE_ATTR = "data-stage";

type HomeStage = {
  /** Which section the visitor is in: 0, 1, 2… while a section holds the
   *  viewport, fractional while the next one is scrolling in. */
  stage: MotionValue<number>;
  /** 0→1 progress through the current section's own content. */
  within: MotionValue<number>;
  /** 0 = card assembled, 1 = fully taken apart (the hero slider). */
  separation: MotionValue<number>;
};

const HomeStageContext = createContext<HomeStage | null>(null);

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * The homepage's one scroll listener. It turns scroll position into "which
 * section, and how far through it" by measuring the real sections, so the
 * card's poses stay locked to the copy they were composed against at any
 * screen size, however tall a section grows.
 */
export function HomeStageProvider({ children }: { children: React.ReactNode }) {
  const stage = useMotionValue(0);
  const within = useMotionValue(0);
  const separation = useMotionValue(0);

  useEffect(() => {
    let holds: { start: number; end: number }[] = [];

    const update = () => {
      if (!holds.length) return;
      const y = window.scrollY;
      let i = holds.length - 1;
      while (i > 0 && y < holds[i].start) i--;
      const { start, end } = holds[i];
      const next = holds[i + 1];
      within.set(Math.min(1, Math.max(0, (y - start) / Math.max(end - start, 1))));
      if (!next || y <= end) return stage.set(i);
      const t = (y - end) / Math.max(next.start - end, 1);
      // Into the footer the card leaves with the page, so no easing there.
      stage.set(i + (i + 1 === holds.length - 1 ? t : smoothstep(t)));
    };

    const measure = () => {
      holds = Array.from(document.querySelectorAll<HTMLElement>(`[${STAGE_ATTR}]`)).map(
        (el) => {
          const start = el.getBoundingClientRect().top + window.scrollY;
          return { start, end: start + Math.max(0, el.offsetHeight - window.innerHeight) };
        }
      );
      update();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
    };
  }, [stage, within]);

  const value = useMemo(
    () => ({ stage, within, separation }),
    [stage, within, separation]
  );
  return <HomeStageContext.Provider value={value}>{children}</HomeStageContext.Provider>;
}

export function useHomeStage() {
  const value = useContext(HomeStageContext);
  if (!value) throw new Error("useHomeStage must be used inside <HomeStageProvider>");
  return value;
}
