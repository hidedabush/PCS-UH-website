import type { Viewport } from "next";
import { Archivo, Instrument_Serif } from "next/font/google";
import ScrollGpuScene from "@/components/ScrollGpuScene";
import Sky from "@/components/Sky";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Mission from "@/components/Mission";
import Offerings from "@/components/Offerings";
import GitHubRepoPanel from "@/components/GitHubRepoPanel";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import CodeTicker from "@/components/CodeTicker";
import { HomeStageProvider } from "@/lib/home-stage";
import { cn } from "@/lib/utils";

const poster = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-poster" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif" });

export const viewport: Viewport = { themeColor: "#102029" };

export default function Page() {
  return (
    // `.atmosphere` switches the shared palette for as long as it is mounted
    // (see app/globals.css).
    <div className={cn("atmosphere", poster.variable, serif.variable)}>
      <HomeStageProvider>
        <Sky />
        <ScrollGpuScene />
        <Navbar variant="editorial" />
        <main id="main" tabIndex={-1} className="relative outline-none">
          <Hero />
          <CodeTicker strip={0} />
          <Mission />
          <CodeTicker strip={1} />
          <Offerings />
          <CodeTicker strip={2} />
          <GitHubRepoPanel />
          <CodeTicker strip={3} />
          <FinalCTA />
        </main>
        <Footer variant="editorial" />
      </HomeStageProvider>
    </div>
  );
}
