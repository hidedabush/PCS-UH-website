import Link from "next/link";
import Statement from "@/components/Statement";
import { projects } from "@/data/projects";
import { GITHUB_URL } from "@/data/nav";

/** The headline spans the page, the card floats under it, and the featured
 *  repositories are set like captions to the work. */
export default function GitHubRepoPanel() {
  const featured = projects.filter((p) => p.featured);

  return (
    <section
      id="github"
      data-stage
      className="relative flex min-h-svh flex-col px-5 pb-[10svh] pt-[54svh] md:px-8 md:pt-[17svh] lg:px-10"
      aria-label="GitHub repositories"
    >
      <p className="mb-5 text-[13px] text-textSecondary">SEC.03 // SOURCE_CONTROL</p>
      <Statement
        lines={["Open Repositories.", "Real Systems."]}
        className="text-[14.2vw] md:text-[min(10.6vw,21svh)]"
      />

      <div className="mt-10 md:mt-auto md:w-[44%] md:pt-14">
        <p className="max-w-[24em] font-serif text-[1.5rem] leading-[1.25] text-textPrimary md:text-[1.75rem]">
          PCS projects are built to be studied, forked, improved, and shown. Our
          GitHub is the technical portfolio of the organization.
        </p>

        <ul className="mt-12 space-y-10">
          {featured.map((project) => (
            <li key={project.id} className="border-l border-textPrimary/50 pl-6">
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <h3 className="text-xl font-semibold text-textPrimary">{project.name}</h3>
                <span className="text-[13px] text-textSecondary">{project.status}</span>
              </div>
              <p className="mt-2 max-w-[46ch] text-[17px] leading-relaxed text-textSecondary">
                {project.description}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-6">
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.name} on GitHub`}
                  className="editorial-link inline-flex min-h-11 items-center text-[15px] text-textPrimary"
                >
                  View
                </a>
                {project.stack.map((tech) => (
                  <span key={tech} className="text-[13px] text-textSecondary">
                    {tech}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <p className="font-code text-[13px] text-textSecondary">
          $ git clone uh-pcs/future-of-computing
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:pr-20">
          <Link
            href="/projects#submit"
            className="editorial-link inline-flex min-h-11 items-center text-[15px] text-textPrimary"
          >
            Submit a Project
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-button"
          >
            View GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
