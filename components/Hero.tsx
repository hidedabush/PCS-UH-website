"use client";

import { useRef } from "react";
import { animate, motion, useMotionValueEvent } from "framer-motion";
import { Github } from "lucide-react";
import { useHomeStage } from "@/lib/home-stage";
import { cn } from "@/lib/utils";
import { GITHUB_URL, MEMBERSHIP_FORM_URL } from "@/data/nav";

const HEADLINE = ["Parallel", "Computing", "Society"];

const FIELDS = [
  "CUDA kernels",
  "GPU arch",
  "Thread blocks",
  "HPC systems",
  "AI infra",
  "Parallel execution",
];

const ease = [0.16, 1, 0.3, 1] as const;

/** Slides the exploded view between assembled and fully apart. */
function SeparationControl({ className }: { className?: string }) {
  const { separation } = useHomeStage();
  const input = useRef<HTMLInputElement>(null);

  // The arrival animation moves the handle too.
  useMotionValueEvent(separation, "change", (v) => {
    if (input.current && document.activeElement !== input.current) {
      input.current.value = String(Math.round(v * 100));
    }
  });

  return (
    <label className={cn("flex items-center gap-4 text-[13px] text-textPrimary", className)}>
      <span className="whitespace-nowrap">Take apart</span>
      <input
        ref={input}
        type="range"
        min={0}
        max={100}
        defaultValue={0}
        aria-label="Take the graphics card apart"
        className="separation min-w-0 flex-1 md:w-40 md:flex-none xl:w-32 2xl:w-48"
        onChange={(e) => {
          separation.stop();
          animate(separation, Number(e.target.value) / 100, { duration: 0.25 });
        }}
      />
    </label>
  );
}

/**
 * The card is the hero: it fills the frame from the shared ScrollGpuScene
 * layer. The title runs up the left edge as three parallel lines, and
 * everything else is a caption along the bottom.
 */
export default function Hero() {
  return (
    <section
      id="home"
      data-stage
      className="relative h-svh min-h-[600px] md:min-h-[620px]"
      aria-label="Introduction"
    >
      <div className="absolute inset-x-5 bottom-[172px] md:inset-x-auto md:bottom-[180px] md:left-8 lg:bottom-[136px] lg:left-10">
        <h1 className="poster text-[min(20vw,13svh)] text-textPrimary md:rotate-180 md:text-[min(16.2svh,9.6vw)] md:[writing-mode:vertical-rl]">
          {HEADLINE.map((word, i) => (
            <span key={word} className="block overflow-hidden md:px-[0.03em]">
              <motion.span
                className="block"
                initial="hidden"
                animate="visible"
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
                transition={{ duration: 1.1, delay: 0.1 + i * 0.12, ease }}
              >
                {word}
                {i < HEADLINE.length - 1 ? " " : ""}
              </motion.span>
            </span>
          ))}
        </h1>
        {/* Fills the space left by the shortest line of the title. */}
        <motion.ul
          className="absolute right-0 top-0 hidden rotate-180 text-[13px] leading-[1.35] text-textSecondary [writing-mode:vertical-rl] lg:block"
          initial="hidden"
          animate="visible"
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
          transition={{ duration: 1.2, delay: 1.2 }}
        >
          {FIELDS.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </motion.ul>
      </div>

      {/* Small screens get the control above the card, clear of the title. */}
      <SeparationControl className="absolute inset-x-5 top-16 md:inset-x-auto md:right-8 lg:right-10 xl:hidden" />

      <motion.div
        className="absolute inset-x-5 bottom-6 flex flex-col gap-3 md:inset-x-8 md:bottom-9 lg:inset-x-10 lg:flex-row lg:items-end lg:justify-between"
        initial="hidden"
        animate="visible"
        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
        transition={{ duration: 1, delay: 0.7 }}
      >
        <div>
          <p className="text-[13px] text-textSecondary">University of Houston</p>
          <p className="mt-1 whitespace-nowrap font-serif text-2xl leading-none text-textPrimary md:text-[2rem] lg:text-[1.75rem] xl:text-[2rem]">
            The Future of Computing Is Parallel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 lg:flex-nowrap lg:pr-20 2xl:gap-x-8">
          <SeparationControl className="hidden xl:flex" />
          <a
            href="#offer"
            className="editorial-link inline-flex min-h-11 items-center whitespace-nowrap text-[15px] text-textPrimary"
          >
            View Workshops
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-[15px] text-textPrimary"
          >
            <Github className="h-4 w-4" aria-hidden />
            Explore GitHub
          </a>
          <a
            href={MEMBERSHIP_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-button order-first shrink-0 lg:order-none"
          >
            Join PCS
          </a>
        </div>
      </motion.div>
    </section>
  );
}
