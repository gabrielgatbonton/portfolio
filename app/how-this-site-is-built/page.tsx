import { PageHeader } from "@/components/PageHeader";
import Content from "@/content/how-this-site-is-built.mdx";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "How this site is built",
  description: "The AWS architecture, Terraform, deploys and cost behind this site.",
  path: "/how-this-site-is-built/",
});

export default function HowThisSiteIsBuiltPage() {
  return (
    <>
      <PageHeader
        title="How this site is built"
        lead="A static Next.js export, served from a private S3 bucket through CloudFront, all managed with Terraform."
      />
      <div className="prose-doc">
        <Content />
      </div>
    </>
  );
}
