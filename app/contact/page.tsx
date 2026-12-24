import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Get in touch with ${site.name}.`,
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact" />
      <div className="prose-doc">
        <p>
          I&apos;m happy to talk about cloud architecture, the case studies here, or a system
          you&apos;re trying to design. I&apos;m based in the Philippines (UTC+8).
        </p>
      </div>
      <div className="my-10">
        <ContactForm email={site.links.email} />
      </div>
      <div className="prose-doc">
        <h2>Other ways to reach me</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${site.links.email}`}>{site.links.email}</a>
          </li>
          <li>
            LinkedIn: <a href={site.links.linkedin}>{site.links.linkedin.replace("https://www.", "")}</a>
          </li>
          <li>
            GitHub: <a href={site.links.github}>{site.links.github.replace("https://", "")}</a>
          </li>
        </ul>
      </div>
    </>
  );
}
