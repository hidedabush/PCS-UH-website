"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { useHomeStage } from "@/lib/home-stage";

/** One graded cloud photograph, visible while `range` of the page passes. */
function Plate({
  src,
  stage,
  input,
  output,
  position,
  eager = false,
}: {
  src: string;
  stage: MotionValue<number>;
  input: number[];
  output: number[];
  position: string;
  eager?: boolean;
}) {
  const opacity = useTransform(stage, input, output);
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      <div className="sky-drift absolute inset-0">
        {/* Already small, graded WebP — nothing left for the optimizer to do. */}
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          preload={eager}
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    </motion.div>
  );
}

/**
 * The homepage's fixed backdrop: high cirrus at the hero, a storm front
 * through the middle, and cumulus at the end. Photographs are public domain /
 * CC0, sources in public/atmosphere/CREDITS.md.
 */
export default function Sky() {
  const { stage } = useHomeStage();
  const shade = useTransform(stage, [0, 1, 2, 3, 4], [0.06, 0.4, 0.5, 0.48, 0.48]);

  // Phone copy runs across the whole sky instead of beside the card.
  const phoneShade = useTransform(stage, [0, 1, 2], [0, 0.2, 0.5]);

  return (
    <div aria-hidden className="fixed inset-0 overflow-hidden bg-obsidian">
      <Plate
        src="/atmosphere/cirrus.webp"
        stage={stage}
        input={[1.2, 2]}
        output={[1, 0]}
        position="60% 50%"
        eager
      />
      <Plate
        src="/atmosphere/storm.webp"
        stage={stage}
        input={[1, 1.9, 3.2, 4]}
        output={[0, 1, 1, 0]}
        position="50% 60%"
      />
      <Plate
        src="/atmosphere/cumulus.webp"
        stage={stage}
        input={[3.1, 3.9]}
        output={[0, 1]}
        position="50% 40%"
      />
      <motion.div className="absolute inset-0 bg-obsidian" style={{ opacity: shade }} />
      <motion.div
        className="absolute inset-0 bg-obsidian md:hidden"
        style={{ opacity: phoneShade }}
      />
      {/* The side the hero type sits on, held darker for contrast. */}
      <div className="absolute inset-y-0 left-0 w-3/5 bg-gradient-to-r from-obsidian/75 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-obsidian/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-obsidian/70 to-transparent" />
      <div className="atmosphere-grain absolute inset-0" />
    </div>
  );
}
