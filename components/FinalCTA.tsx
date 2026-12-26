import Link from "next/link";
import Statement from "@/components/Statement";
import { DISCORD_URL, MEMBERSHIP_FORM_URL } from "@/data/nav";

/** The closing frame: the card back in one piece above the clouds, and the
 *  invitation set as large as the page allows. */
export default function FinalCTA() {
  return (
    <section
      id="join"
      data-stage
      className="relative flex min-h-svh flex-col justify-end px-5 pb-[9svh] pt-[50svh] md:px-8 lg:px-10"
      aria-label="Join UH PCS"
    >
      <p className="mb-5 flex flex-wrap gap-x-6 text-[13px] text-textSecondary">
        <span>SEC.04 // ACCESS_CONTROL</span>
        <span>pcs://join/access_control</span>
      </p>
      <Statement
        lines={["Start before", "you feel ready."]}
        className="text-[17.4vw] md:text-[min(13.4vw,27svh)]"
      />
      <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <p className="max-w-[27em] font-serif text-[1.5rem] leading-[1.25] text-textPrimary md:text-[1.75rem]">
          You do not need CUDA experience to join. PCS is built for students who
          are curious, ambitious, and ready to learn by building.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 md:pr-20">
          <a
            href={MEMBERSHIP_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-button"
          >
            Become a Member
          </a>
          {DISCORD_URL ? (
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link inline-flex min-h-11 items-center text-[15px] text-textPrimary"
            >
              Join Discord
            </a>
          ) : null}
          <Link
            href="/contact"
            className="editorial-link inline-flex min-h-11 items-center text-[15px] text-textPrimary"
          >
            Contact Officers
          </Link>
        </div>
      </div>
    </section>
  );
}
