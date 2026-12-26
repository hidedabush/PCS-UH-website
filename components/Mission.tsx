import Statement from "@/components/Statement";
import { cn } from "@/lib/utils";

const pillars = [
  {
    index: "01",
    name: "Learn",
    description:
      "Hands-on workshops in CUDA, GPU architecture, and systems thinking.",
    offset: "",
  },
  {
    index: "02",
    name: "Build",
    description:
      "Real projects that turn concepts into portfolio-ready technical work.",
    offset: "lg:ml-[8vw]",
  },
  {
    index: "03",
    name: "Connect",
    description:
      "Industry talks, recruiter access, alumni support, and mentorship.",
    offset: "lg:ml-[16vw]",
  },
];

/** Copy keeps to the right; the assembled card holds the left. The three
 *  pillars step down and across as the card slowly turns beside them. */
export default function Mission() {
  return (
    <section
      id="mission"
      data-stage
      className="relative px-5 pb-[14svh] pt-[56svh] md:px-8 md:pt-[20svh] lg:px-10"
      aria-label="Mission"
    >
      <div className="md:ml-[46%]">
        <p className="mb-5 text-[13px] text-textSecondary">SEC.01 // MISSION</p>
        <Statement
          lines={["Our", "Mission"]}
          className="text-[25vw] md:text-[min(13vw,26svh)]"
        />
        <p className="mt-8 max-w-[26em] font-serif text-[1.65rem] leading-[1.22] text-textPrimary md:text-[2.1rem]">
          UH PCS closes the gap between traditional CS/ECE education and the
          real-world demand for GPU computing, parallel systems, and
          performance-focused engineering.
        </p>
      </div>

      <ol className="mt-[18svh] space-y-[9svh] md:ml-[46%] lg:mt-[30svh]">
        {pillars.map((pillar) => (
          <li key={pillar.name} className={cn("max-w-[30rem]", pillar.offset)}>
            <p className="text-[13px] text-textSecondary">
              pcs://mission/{pillar.index}_{pillar.name.toLowerCase()}
            </p>
            <h3 className="poster mt-2 text-[19vw] text-textPrimary md:text-[min(8vw,16svh)]">
              {pillar.name}
            </h3>
            <p className="mt-4 max-w-[34ch] text-[17px] leading-relaxed text-textSecondary">
              {pillar.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
