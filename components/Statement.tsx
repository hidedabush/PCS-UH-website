"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Oversized section title. Lines rise out of their own baselines together,
 * the one reveal the homepage uses.
 */
export default function Statement({
  lines,
  className,
}: {
  lines: string[];
  className?: string;
}) {
  return (
    <motion.h2
      className={cn("poster text-textPrimary", className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
    >
      {lines.map((line, i) => (
        <span key={line} className="block overflow-hidden pt-[0.04em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: "102%" }, visible: { y: 0 } }}
            transition={{ duration: 1.1, delay: i * 0.09, ease }}
          >
            {line}
            {i < lines.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}
