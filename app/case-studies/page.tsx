import { CaseStudyCard } from "@/components/CaseStudyCard";
import { PageHeader } from "@/components/PageHeader";
import { StatusKey } from "@/components/StatusBadge";
import { getAllCaseStudies } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Case studies",
  description: "Architecture case studies: constraints, decisions, trade-offs and results.",
  path: "/case-studies/",
});

export default async function CaseStudiesPage() {
  const studies = await getAllCaseStudies();
  return (
    <>
      <PageHeader
        title="Case studies"
        lead="How I designed each system: the constraints, the decisions and trade-offs, and the results."
      >
        <StatusKey />
      </PageHeader>
      <div className="grid gap-4">
        {studies.map((s) => (
          <CaseStudyCard key={s.slug} study={s} headingLevel="h2" />
        ))}
      </div>
    </>
  );
}
