import Link from "next/link";
import type { CaseStudyFrontmatter } from "@/lib/content-schema";
import { readDiagramSvg } from "./Diagram";
import { StatusBadge } from "./StatusBadge";

type CaseStudyCardProps = {
  study: CaseStudyFrontmatter;
  /** Home has its own before and after section, so it hides the card's. */
  showKeyNumber?: boolean;
  /** h2 where the cards sit directly under the page's h1, h3 under a section's h2. */
  headingLevel?: "h2" | "h3";
};

export function CaseStudyCard({
  study,
  showKeyNumber = true,
  headingLevel: Heading = "h3",
}: CaseStudyCardProps) {
  const svg = readDiagramSvg(`/diagrams/${study.slug}.svg`);

  return (
    <article className="group relative overflow-hidden rounded-lg border border-border transition-colors hover:border-accent">
      {/* A preview of the case study's diagram. Decorative: the case study has the full diagram and its description.
          The SVG keeps its aspect ratio and is capped at 280px high, so it is never cropped. */}
      <div
        aria-hidden="true"
        className="pointer-events-none border-b border-border bg-surface px-6 py-4 [&>svg]:mx-auto [&>svg]:block [&>svg]:h-auto [&>svg]:max-h-[280px] [&>svg]:w-full"
        // Our own SVGs from public/, never user input.
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <StatusBadge status={study.status} />
          <span className="font-mono text-xs text-muted">{study.period}</span>
        </div>
        <Heading className="mt-3 text-lg font-semibold leading-snug">
          <Link href={`/case-studies/${study.slug}/`} className="after:absolute after:inset-0">
            {study.title}
          </Link>
        </Heading>
        <p className="mt-2 text-muted">{study.summary}</p>
        {showKeyNumber ? (
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-2xl font-semibold text-accent">
              {study.keyNumber.value}
            </span>
            <span className="text-sm text-muted">{study.keyNumber.label}</span>
          </p>
        ) : null}
      </div>
    </article>
  );
}
