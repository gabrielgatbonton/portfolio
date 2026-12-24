import Link from "next/link";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { Portrait } from "@/components/Portrait";
import { getAllCaseStudies } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/** Confirmed figures only. */
const keyNumbers = [
  {
    figure: "93",
    label: "production resources brought under Terraform, with zero rebuilds and no downtime",
  },
  {
    figure: "2",
    label: "availability zones behind the live pricing calculator, with a WAF and auto scaling",
  },
  {
    figure: "~20",
    label: "staff across three divisions using the operations platform I built, every day",
  },
  {
    figure: "90%",
    label: "fewer database queries per request, from 60 to 6, on the status system's busiest endpoint",
  },
];

export default async function Home() {
  const featured = (await getAllCaseStudies()).filter((s) => s.featured).slice(0, 3);

  return (
    <>
      <section
        aria-labelledby="intro"
        className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:gap-10"
      >
        <div className="min-w-0 flex-1">
          <h1 id="intro" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            I came to build software. I stayed to design the cloud it runs on.
          </h1>
          <p className="mt-6 text-lg text-muted">
            I&apos;m Gabriel, a software engineer on Converge Cloud, a Philippine public cloud. I build
            and run production systems, and I design them to stay up and stay affordable. I&apos;m
            working toward Cloud Solutions Architect.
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

      <section aria-labelledby="numbers" className="mt-16">
        <h2 id="numbers" className="text-xl font-semibold">
          Key numbers
        </h2>
        <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {keyNumbers.map((n) => (
            <div key={n.figure} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-muted">{n.label}</dt>
              <dd className="font-mono text-3xl font-semibold text-accent">{n.figure}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
