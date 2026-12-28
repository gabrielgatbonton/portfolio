import type { Metadata } from "next";
import { Glance } from "@/components/Glance";
import { StatusBadge } from "@/components/StatusBadge";
import { getCaseStudy, listSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

// Static export: only slugs that exist in content/case-studies are built.
export const dynamicParams = false;

export function generateStaticParams() {
  return listSlugs("case-studies").map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  return pageMetadata({
    title: study.title,
    description: study.summary,
    path: `/case-studies/${slug}/`,
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const { Content, ...study } = await getCaseStudy(slug);

  return (
    <article>
      <header className="mb-10">
        <StatusBadge status={study.status} />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{study.title}</h1>
        <Glance glance={study.glance} />
        <p className="mt-6 text-lg text-muted">{study.summary}</p>
        <dl className="mt-6 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1 text-sm">
          <dt className="text-muted">Period</dt>
          <dd className="font-mono">{study.period}</dd>
          <dt className="text-muted">Stack</dt>
          <dd>{study.stack.join(", ")}</dd>
          {study.liveUrl ? (
            <>
              <dt className="text-muted">Live</dt>
              <dd>
                <a href={study.liveUrl} className="text-accent underline underline-offset-4">
                  {new URL(study.liveUrl).host}
                </a>
              </dd>
            </>
          ) : null}
        </dl>
      </header>
      <div className="prose-doc">
        <Content />
      </div>
    </article>
  );
}
