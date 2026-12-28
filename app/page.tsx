import Link from "next/link";
import { BeforeAfter } from "@/components/BeforeAfter";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { Portrait } from "@/components/Portrait";
import { siteCard, sortCards } from "@/lib/cards";
import { getAllCaseStudies } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/** Confirmed figures only. Each tile links to its case study. */
const changes = [
  {
    before: "2–4 hours",
    after: "10–30 minutes",
    label: "Typical infrastructure change (estimate)",
    caseStudy: "terraform-import",
  },
  {
    before: "Up to 1 hour",
    after: "Under 20 minutes",
    label: "Releasing an update",
    caseStudy: "operations-platform",
  },
  {
    before: "3 separate logins",
    after: "1 sign-in",
    label: "Internal tools for about 20 staff",
    caseStudy: "operations-platform",
  },
  {
    before: "60",
    after: "6",
    label: "Database queries per request, busiest endpoint (status system, not deployed yet)",
    caseStudy: "status-page",
  },
];

export default async function Home() {
  const featured = sortCards([...(await getAllCaseStudies()), siteCard]).filter((s) => s.featured);

  return (
    <>
      <section
        aria-labelledby="intro"
        className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:gap-10"
      >
        <div className="min-w-0 flex-1">
          <p className="mb-3 text-sm text-muted">
            <span className="block">Software Engineer, Converge Cloud</span>{" "}
            <span className="block">Working toward Cloud Solutions Architect</span>
          </p>
          <h1 id="intro" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            I came to build software. I stayed to design the cloud it runs on.
          </h1>
          <p className="mt-6 text-lg text-muted">
            I&apos;m Gabriel. I build and run production systems on Converge Cloud, a Philippine
            public cloud, and I design them to stay up and stay affordable.{" "}
            <Link
              href="/how-this-site-is-built/"
              className="text-accent underline underline-offset-4"
            >
              This site runs on AWS
            </Link>
            , built with Terraform.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <Link href="/resume/" className="text-accent underline underline-offset-4">
                Resume
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="text-accent underline underline-offset-4">
                Contact
              </Link>
            </li>
            <li>
              <a href={site.links.linkedin} className="text-accent underline underline-offset-4">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={site.links.github} className="text-accent underline underline-offset-4">
                GitHub
              </a>
            </li>
          </ul>
        </div>
        <div className="w-44 shrink-0 sm:w-52">
          <Portrait
            name="portrait-home"
            alt="Gabriel Gatbonton smiling, in a gray suit and navy striped tie, against a plain white wall."
            sizes="(min-width: 640px) 13rem, 11rem"
            priority
          />
        </div>
      </section>

      <section aria-labelledby="before-after" className="mt-16">
        <h2 id="before-after" className="text-xl font-semibold">
          Before and after
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {changes.map((c) => (
            <li
              key={c.label}
              className="relative flex flex-col gap-3 rounded-lg border border-border p-4 transition-colors hover:border-accent"
            >
              <h3 className="text-sm">
                <Link href={`/case-studies/${c.caseStudy}/`} className="after:absolute after:inset-0">
                  {c.label}
                </Link>
              </h3>
              <div className="text-lg">
                <BeforeAfter before={c.before} after={c.after} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured" className="mt-16">
        <div className="flex items-baseline justify-between">
          <h2 id="featured" className="text-xl font-semibold">
            Featured case studies
          </h2>
          <Link href="/case-studies/" className="text-sm text-muted hover:text-foreground">
            All case studies
          </Link>
        </div>
        <div className="mt-6 grid gap-4">
          {featured.map((s) => (
            <CaseStudyCard key={s.slug} study={s} showKeyNumber={false} />
          ))}
        </div>
      </section>
    </>
  );
}
