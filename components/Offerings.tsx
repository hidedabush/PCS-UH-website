import Statement from "@/components/Statement";
import { offerings } from "@/data/offerings";

const readable = (code: string) => code.replaceAll("_", " ").toLowerCase();

/** An index of what the club runs. The card sits to the right and comes apart
 *  layer by layer as the four entries scroll past it. */
export default function Offerings() {
  return (
    <section
      id="offer"
      data-stage
      className="relative px-5 pb-[16svh] pt-[56svh] md:px-8 md:pt-[18svh] lg:px-10"
      aria-label="What we offer"
    >
      <p className="mb-5 text-[13px] text-textSecondary">SEC.02 // ACTIVE_PROTOCOLS</p>
      <Statement
        lines={["What", "We Offer"]}
        className="text-[22vw] md:text-[min(12vw,24svh)]"
      />
      <p className="mt-6 max-w-[22em] font-serif text-[1.65rem] leading-[1.22] text-textPrimary md:text-[2.1rem]">
        From first CUDA kernel to portfolio-ready systems.
      </p>

      <ul className="mt-[14svh] space-y-[11svh] md:w-[58%] md:space-y-[15svh]">
        {offerings.map((offering) => (
          <li
            key={offering.node}
            className="grid gap-x-8 gap-y-3 lg:grid-cols-[10.5rem_1fr]"
          >
            <div className="text-[13px] leading-relaxed text-textSecondary lg:pt-1.5">
              <p>{offering.node}</p>
              <p className="text-textPrimary">Status: {offering.status.toLowerCase()}</p>
            </div>
            <div>
              <h3 className="poster text-[12.5vw] !leading-[0.92] text-textPrimary md:text-[min(5vw,4.9rem)]">
                {offering.title}
              </h3>
              <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-textSecondary">
                {offering.description}
              </p>
              <p className="mt-3 flex flex-wrap gap-x-5 text-[13px] text-textSecondary">
                {offering.chips.map((chip) => (
                  <span key={chip} className="first-letter:uppercase">
                    {readable(chip)}
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
