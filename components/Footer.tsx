import Link from "next/link";
import {
  Github,
  Linkedin,
  Instagram,
  MessagesSquare,
  Mail,
} from "lucide-react";
import {
  navLinks,
  GITHUB_URL,
  DISCORD_URL,
  LINKEDIN_URL,
  INSTAGRAM_URL,
  CONTACT_EMAIL,
  contactMailto,
} from "@/data/nav";

const systemStats = [
  { label: "SYSTEM_UPTIME", value: "99.9%" },
  { label: "THREADS_ACTIVE", value: "1024" },
  { label: "LATENCY", value: "24MS" },
  { label: "MODE", value: "PARALLEL" },
];

const socials = [
  { label: "GitHub", href: GITHUB_URL, icon: Github },
  { label: "Discord", href: DISCORD_URL, icon: MessagesSquare },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: Linkedin },
  { label: "Instagram", href: INSTAGRAM_URL, icon: Instagram },
].flatMap(({ href, ...social }) => (href ? [{ ...social, href }] : []));

/** The homepage's footer: the same content as the default one, set as type
 *  on the darkest part of the sky. */
function EditorialFooter() {
  return (
    <footer
      data-stage
      className="relative bg-obsidian px-5 pb-8 pt-20 text-[15px] text-textSecondary md:px-8 md:pt-28 lg:px-10"
      aria-label="Footer"
    >
      <div className="grid gap-14 md:grid-cols-[1.7fr_1fr_1fr] md:gap-10">
        <div>
          <p className="poster text-6xl text-textPrimary md:text-8xl">UH PCS</p>
          <p className="mt-4 text-[13px]">University of Houston Parallel Computing Society</p>
          <p className="mt-6 max-w-[24em] font-serif text-[1.5rem] leading-[1.25] text-textPrimary">
            A student organization teaching the compute stack behind modern AI,
            graphics, and scientific computing — one kernel at a time.
          </p>
          <a
            href={contactMailto()}
            className="editorial-link mt-4 inline-flex min-h-11 items-center text-textPrimary"
          >
            {CONTACT_EMAIL}
          </a>
        </div>

        <nav aria-label="Footer" className="md:pt-3">
          <p className="text-[13px]">/NAVIGATE</p>
          <ul className="mt-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-9 items-center text-textPrimary transition-colors hover:text-gpu"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:pt-3">
          <p className="text-[13px]">/UPLINK</p>
          <ul className="mt-3">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-2.5 text-textPrimary transition-colors hover:text-gpu"
                >
                  <social.icon className="h-4 w-4" aria-hidden />
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-20 text-[13px] text-textPrimary">[SYSTEM.ONLINE]</p>
      <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-2 text-[13px]">
        {systemStats.map((stat) => (
          <div key={stat.label} className="flex gap-2">
            <dt>{stat.label}</dt>
            <dd className="text-textPrimary">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap justify-between gap-x-10 gap-y-2 pr-20 text-[13px]">
        <p>
          © {new Date().getFullYear()} UH Parallel Computing Society{" "}
          <span className="mx-1 text-uhred" aria-hidden>
            ■
          </span>{" "}
          University of Houston
        </p>
        <p>EXIT_CODE: 0 · PROCESS COMPLETE</p>
      </div>
      {/* Attribution required by the model's CC BY-NC 4.0 license. */}
      <p className="mt-4 pr-20 text-[13px] leading-relaxed">
        3D model:{" "}
        <a
          href="https://sketchfab.com/3d-models/geforce-rtx-4090-founders-edition-d417c0b4c3bd475eb9669afcd14a2601"
          target="_blank"
          rel="noopener noreferrer"
          className="text-textPrimary underline underline-offset-4 hover:text-gpu"
        >
          GeForce RTX 4090 Founders Edition
        </a>{" "}
        by{" "}
        <a
          href="https://sketchfab.com/exela"
          target="_blank"
          rel="noopener noreferrer"
          className="text-textPrimary underline underline-offset-4 hover:text-gpu"
        >
          exéla
        </a>
        , modified, licensed under{" "}
        <a
          href="https://creativecommons.org/licenses/by-nc/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-textPrimary underline underline-offset-4 hover:text-gpu"
        >
          CC BY-NC 4.0
        </a>
        .
      </p>
    </footer>
  );
}

export default function Footer({
  variant = "default",
}: {
  variant?: "default" | "editorial";
}) {
  if (variant === "editorial") return <EditorialFooter />;

  return (
    <footer className="relative border-t border-line bg-obsidian" aria-label="Footer">
      {/* system status bar */}
      <div className="border-b border-line bg-graphite/50">
        <div className="mx-auto flex max-w-site flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 font-mono text-[10px] tracking-[0.2em] text-textMuted sm:px-6 lg:px-10">
          <span className="flex items-center gap-2 text-gpu">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-gpu" aria-hidden />
            [SYSTEM.ONLINE]
          </span>
          {systemStats.map((stat) => (
            <span key={stat.label}>
              {stat.label}: <span className="text-textSecondary">{stat.value}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-site gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr,1fr,1fr] lg:px-10">
        {/* identity */}
        <div>
          <p className="font-display text-lg font-bold tracking-[0.1em] text-textPrimary">
            UH PCS
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-[0.22em] text-textMuted">
            UNIVERSITY OF HOUSTON PARALLEL COMPUTING SOCIETY
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-textSecondary">
            A student organization teaching the compute stack behind modern AI,
            graphics, and scientific computing — one kernel at a time.
          </p>
          <a
            href={contactMailto()}
            className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-textSecondary transition-colors hover:text-mint"
          >
            <Mail className="h-3.5 w-3.5 text-gpu" aria-hidden />
            {CONTACT_EMAIL}
          </a>
        </div>

        {/* quick links */}
        <nav aria-label="Footer">
          <p className="mb-4 font-mono text-[10px] tracking-[0.24em] text-textMuted">
            /NAVIGATE
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-mono text-xs text-textSecondary transition-colors hover:text-mint"
                >
                  <span className="mr-1.5 text-gpu/70">›</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* socials */}
        <div>
          <p className="mb-4 font-mono text-[10px] tracking-[0.24em] text-textMuted">
            /UPLINK
          </p>
          <ul className="space-y-2.5">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 font-mono text-xs text-textSecondary transition-colors hover:text-mint"
                >
                  <social.icon className="h-3.5 w-3.5 text-gpu" aria-hidden />
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* bottom bar with the single UH-red micro accent */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:px-10">
          <p className="font-mono text-[10px] tracking-[0.18em] text-textMuted">
            © {new Date().getFullYear()} UH PARALLEL COMPUTING SOCIETY ·{" "}
            <span className="text-uhred">■</span> UNIVERSITY OF HOUSTON
          </p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-textMuted">
            EXIT_CODE: 0 · PROCESS COMPLETE
          </p>
        </div>
      </div>
    </footer>
  );
}
