"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cudaSnippets, cudaTokens } from "@/data/cudaSnippets";

const STRIPS = 4;
const slice = (list: string[], strip: number) =>
  list.filter((_, i) => i % STRIPS === strip);

/**
 * A line of real CUDA between two sections, pulled sideways by the scroll
 * itself: it only moves when the visitor does. Each of the four strips
 * carries its own share of the snippets.
 */
export default function CodeTicker({ strip }: { strip: 0 | 1 | 2 | 3 }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    strip % 2 ? ["-38%", "0%"] : ["0%", "-38%"]
  );

  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden py-[6svh]">
      <motion.div
        className="flex w-max gap-14 whitespace-nowrap px-5 font-code text-[15px] text-textSecondary md:px-8 lg:px-10"
        style={{ x: reduced ? 0 : x }}
      >
        {[...slice(cudaSnippets, strip), ...slice(cudaTokens, strip)].map((line) => (
          <span key={line}>{line}</span>
        ))}
      </motion.div>
    </div>
  );
}
