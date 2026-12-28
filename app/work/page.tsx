import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { CardScreenshots } from "@/components/Screenshot";
import { StatusBadge, StatusKey } from "@/components/StatusBadge";
import { getAllCaseStudies, getAllWork, type WorkItem } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Work",
  description: "Systems I've built or helped build, grouped by area.",
  path: "/work/",
});

/** Ids cannot contain spaces: aria-labelledby reads them as separate ids. */
function areaId(area: string) {
  return `area-${area.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export default async function WorkPage() {
  const items = await getAllWork();
  const caseStudyTitles = new Map(
    (await getAllCaseStudies()).map((study) => [study.slug, study.title]),
  );
  const byArea = new Map<string, WorkItem[]>();
  for (const item of items) {
    byArea.set(item.area, [...(byArea.get(item.area) ?? []), item]);
  }

  return (
    <>
      <PageHeader
        title="Work"
        lead="Systems I've built or helped build, grouped by area. Where there's a case study, the card links to it."
      >
        <StatusKey />
      </PageHeader>
      {[...byArea].map(([area, list]) => (
        <section key={area} className="mt-10 first:mt-0" aria-labelledby={areaId(area)}>
          <h2 id={areaId(area)} className="text-xl font-semibold">
            {area}
          </h2>
          <ul className="mt-4 grid gap-4">
            {list.map(({ Content, ...item }) => (
              <li key={item.slug} className="rounded-lg border border-border p-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-semibold">{item.title}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-muted">{item.summary}</p>
                <div className="prose-doc mt-3 text-sm">
                  <Content />
                </div>
                {item.screenshots ? <CardScreenshots items={item.screenshots} /> : null}
                <p className="mt-3 font-mono text-xs text-muted">{item.stack.join(" · ")}</p>
                {item.caseStudy || item.liveLink ? (
                  <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    {item.caseStudy ? (
                      <Link
                        href={`/case-studies/${item.caseStudy}/`}
                        className="text-accent underline underline-offset-4"
                      >
                        Read the case study
                        {/* Two cards can link to the same study; name it for screen readers. */}
                        <span className="sr-only">: {caseStudyTitles.get(item.caseStudy)}</span>
                      </Link>
                    ) : null}
                    {item.liveLink ? (
                      <a href={item.liveLink.url} className="text-accent underline underline-offset-4">
                        {item.liveLink.text}
                      </a>
                    ) : null}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
