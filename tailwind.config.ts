import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // Colors resolve to CSS variables (see :root in app/globals.css) so the
      // homepage can swap the palette for shared chrome without forking it.
      colors: {
        obsidian: "rgb(var(--c-obsidian) / <alpha-value>)",
        graphite: "rgb(var(--c-graphite) / <alpha-value>)",
        panel: "rgb(var(--c-panel) / 0.72)",
        panelHigh: "rgb(var(--c-panel-high) / 0.68)",
        gpu: "rgb(var(--c-gpu) / <alpha-value>)",
        matrix: "rgb(var(--c-matrix) / <alpha-value>)",
        mint: "rgb(var(--c-mint) / <alpha-value>)",
        cyanStream: "rgb(var(--c-cyan) / <alpha-value>)",
        holo: "rgb(var(--c-holo) / <alpha-value>)",
        uhred: "rgb(var(--c-uhred) / <alpha-value>)",
        textPrimary: "rgb(var(--c-text) / <alpha-value>)",
        textSecondary: "rgb(var(--c-text-2) / <alpha-value>)",
        textMuted: "rgb(var(--c-text-3) / <alpha-value>)",
        line: "rgb(var(--c-mint) / 0.16)",
        lineActive: "rgb(var(--c-gpu) / 0.55)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
        hero: ["var(--font-hero)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        // homepage only
        poster: ["var(--font-poster)", "var(--font-sans)", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        code: ["var(--font-code)", "monospace"],
      },
      maxWidth: {
        site: "1440px",
      },
      boxShadow: {
        glow: "0 0 24px rgb(var(--c-gpu) / 0.22), 0 0 64px rgb(var(--c-gpu) / 0.08)",
        glowStrong:
          "0 0 32px rgb(var(--c-gpu) / 0.38), 0 0 96px rgb(var(--c-holo) / 0.12)",
        insetLine: "inset 0 1px 0 rgba(110, 231, 183, 0.12)",
      },
      backgroundImage: {
        "node-grid":
          "linear-gradient(rgba(110,231,183,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,183,0.055) 1px, transparent 1px)",
        "hero-radial":
          "radial-gradient(ellipse 80% 60% at 70% 30%, rgba(16,185,129,0.14), transparent 60%)",
      },
      animation: {
        "pulse-dot": "pulseDot 2.2s ease-in-out infinite",
        "grid-pan": "gridPan 24s linear infinite",
        marquee: "marquee 32s linear infinite",
        "marquee-y": "marqueeY 22s linear infinite",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 0 0 rgba(16,185,129,0.5)" },
          "50%": { opacity: "0.55", boxShadow: "0 0 0 5px rgba(16,185,129,0)" },
        },
        gridPan: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "48px 48px" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        marqueeY: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
