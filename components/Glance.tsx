import type { CaseStudyFrontmatter } from "@/lib/content-schema";
import { BeforeAfter } from "./BeforeAfter";

const term = "text-sm text-muted";

/** "At a glance" box at the top of every case study, from the `glance` frontmatter. */
export function Glance({ glance }: { glance: CaseStudyFrontmatter["glance"] }) {
  return (
    <section
      aria-labelledby="glance"
      className="mt-6 rounded-lg border border-border bg-surface p-4 sm:p-5"
    >
      <h2 id="glance" className="font-semibold">
        At a glance
      </h2>{" "}
      <dl className="mt-3 grid gap-x-6 gap-y-1 leading-normal sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-y-3 [&>dd]:mb-2 sm:[&>dd]:mb-0">
        <dt className={term}>Starting point</dt> <dd>{glance.start}</dd>{" "}
        <dt className={term}>What I did</dt> <dd>{glance.did}</dd>{" "}
        <dt className={term}>Results</dt>{" "}
        <dd>
          <ul className="grid gap-3">
            {glance.results.map((r) => (
              <li key={r.label} className="border-l-2 border-accent pl-3">
                <p className="mb-1 text-sm">{r.label}</p>{" "}
                {r.before ? (
                  <BeforeAfter before={r.before} after={r.after} />
                ) : (
                  <p className="font-semibold text-accent">{r.after}</p>
                )}
              </li>
            ))}
          </ul>
        </dd>{" "}
        <dt className={term}>My role</dt> <dd>{glance.role}</dd>
      </dl>
    </section>
  );
}
