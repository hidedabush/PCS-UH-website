"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { animate, motion, useTransform } from "framer-motion";
import ErrorBoundary from "@/components/ErrorBoundary";
import type { Callout } from "@/components/GpuModel";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { useHomeStage } from "@/lib/home-stage";
import { cn } from "@/lib/utils";

const GpuModel = dynamic(() => import("@/components/GpuModel"), {
  ssr: false,
  loading: () => null,
});

/** The parts named over the exploded card, as modeled in the GLB. */
const CALLOUTS: Callout[] = [
  { part: "Fan_Front", label: "Front fan", at: [0, 0], rail: 0.78, mobileRail: 0.5 },
  { part: "IO_Plate", label: "IO plate", at: [0, -0.1], rail: 0.17 },
  { part: "Metal_Case", label: "Metal case", at: [0.75, -1], rail: 0.82, mobileRail: 0.5 },
  { part: "Plastic_Cover", label: "Plastic cover", at: [-0.8, 0.95], rail: 0.17 },
  { part: "Radiator", label: "Radiator", at: [0.92, -0.9], rail: 0.78 },
  { part: "Pin_Connector", label: "Pin connector", at: [0, 1], rail: 0.13 },
  { part: "PCB", label: "PCB", at: [0.85, 0.95], rail: 0.18, mobileRail: 0.15 },
  { part: "Fan_Back", label: "Back fan", at: [0, 0], rail: 0.72, mobileRail: 0.45 },
];

/**
 * The 4090 render, mounted once as a fixed full-viewport layer behind every
 * section. It never remounts between sections, only its pose and separation
 * change, so one physical object is threaded through the whole page.
 */
export default function ScrollGpuScene() {
  const { stage, within, separation } = useHomeStage();
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);

  // The arrival: once the model has loaded, the card comes apart.
  useEffect(() => {
    if (!ready) return;
    if (reduced) {
      separation.set(1);
      return;
    }
    const controls = animate(separation, 1, {
      duration: 2.6,
      delay: 0.35,
      ease: [0.45, 0, 0.15, 1],
    });
    return () => controls.stop();
  }, [ready, reduced, separation]);

  // On phones copy scrolls over the card, so it steps back once there is
  // something to read and returns as the next section opens.
  const phoneOpacity = useTransform([stage, within], ([s, w]: number[]) => {
    const blend = s - Math.floor(s);
    const reading = Math.min(1, w * 3.2);
    const dimmed = s < 1 && w === 0 ? 1 : 1 - reading * 0.82;
    // …but not until the previous section's last lines have scrolled clear.
    const returning = Math.max(0, (blend - 0.6) / 0.4);
    return dimmed + (1 - dimmed) * returning;
  });

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0"
      style={{ opacity: mobile ? phoneOpacity : 1 }}
    >
      {/* Decorative, so a missing WebGL context or a failed model download
          must not take the page down with it. */}
      <ErrorBoundary>
        <GpuModel
          className="h-full w-full"
          stage={stage}
          within={within}
          separation={separation}
          callouts={CALLOUTS}
          calloutRefs={calloutRefs}
          onReady={onReady}
        />
      </ErrorBoundary>

      {CALLOUTS.map((callout, i) => (
        <div
          key={callout.part}
          ref={(el) => {
            calloutRefs.current[i] = el;
          }}
          style={{ opacity: 0 }}
          className={cn("absolute inset-0", !callout.mobileRail && "hidden lg:block")}
        >
          {/* dot, leader, label — GpuCard moves these three every frame */}
          <span className="absolute left-0 top-0 h-[5px] w-[5px] bg-textPrimary" />
          <span className="absolute left-0 top-0 h-px w-px origin-top bg-textPrimary/60" />
          <span className="absolute left-0 top-0 whitespace-nowrap text-[13px] leading-none text-textPrimary">
            {callout.label}
          </span>
        </div>
      ))}
    </motion.div>
  );
}
