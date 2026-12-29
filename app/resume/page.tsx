import type { ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Resume",
  description: "Experience, skills, certifications and education, with a PDF download.",
  path: "/resume/",
});

// The text below matches public/resume.pdf word for word. Change both together.

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="border-b border-border pb-2 text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Title and date on one line, wrapping under each other on narrow screens. */
type EntryProps = { title: ReactNode; date: string; place?: string; where?: string };

function Entry({ title, date, place, where }: EntryProps) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{title}</h3>
        <p className="font-mono text-sm text-muted">{date}</p>
      </div>
      {place ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-muted">
          <p className="italic">{place}</p>
          {where ? <p className="italic">{where}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

const skills: [string, string][] = [
  ["Languages", "TypeScript, JavaScript, Python, SQL, HTML, CSS"],
  ["Frontend & Backend", "Next.js, React, Redux Toolkit, Mantine, Django, REST APIs"],
  ["AWS", "S3, CloudFront, Route 53, ACM, Lambda, API Gateway, SES, IAM Identity Center"],
  ["Cloud & Networking", "Multi-AZ, VPC, NAT, security groups, ACLs, load balancing, WAF, auto scaling"],
  ["DevOps & Data", "Terraform, Kubernetes, GitLab CI/CD, GitHub Actions, Linux, PostgreSQL, Redis"],
];

export default function ResumePage() {
  return (
    <>
      <PageHeader title="Resume" />
      <p>
        <a
          href="/resume.pdf"
          download="gabriel-gatbonton-resume.pdf"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
            <path
              d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Download resume (PDF)
        </a>
      </p>

      <div className="mt-10 leading-7">
        <div>
          <p className="text-2xl font-semibold tracking-tight">Gabriel Gatbonton</p>
          <p className="mt-1">
            <a href={`mailto:${site.links.email}`} className="text-accent underline underline-offset-4">
              {site.links.email}
            </a>
          </p>
          <p className="break-words">
            <a href={site.url} className="text-accent underline underline-offset-4">
              gabrielgatbonton.com
            </a>{" "}
            |{" "}
            <a href={site.links.linkedin} className="text-accent underline underline-offset-4">
              linkedin.com/in/gabrielgatbonton
            </a>{" "}
            |{" "}
            <a href={site.links.github} className="text-accent underline underline-offset-4">
              github.com/gabrielgatbonton
            </a>
          </p>
        </div>

        <Section id="summary" title="Summary">
          <p>
            Software engineer who designs, builds and runs production systems on Converge Cloud, a
            Philippine public cloud: a multi-AZ pricing calculator, the official website and an
            internal platform used by 3 divisions. Working toward Cloud Solutions Architect. Portfolio
            runs on AWS, built in Terraform. Studying for AWS Cloud Practitioner.
          </p>
        </Section>

        <Section id="experience" title="Experience">
          <Entry
            title="Cloud Platform and Management Software Engineer"
            date="July 2025 - Present"
            place="Converge ICT Solutions, Converge Cloud"
            where="Philippines"
          />
          <h4 className="mt-4 font-semibold italic">Products in production</h4>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong>Converge Cloud Pricing Calculator</strong> (live since Mar 2026): designed and
              built the frontend and CI/CD, then made it fault tolerant across{" "}
              <strong>2 availability zones</strong> with a <strong>load balancer</strong>,{" "}
              <strong>WAF</strong> and <strong>auto scaling</strong>.
            </li>
            <li>
              <strong>Official Converge Cloud website</strong> (live since Oct 2025): manage, design
              and maintain it with marketing.
            </li>
            <li>
              <strong>Converge Cloud internal operations platform</strong> (live since Jan 2026):
              created the app shell and shared UI library, used daily by{" "}
              <strong>about 20 staff across 3 cloud divisions</strong> with permission-scoped
              access.
            </li>
            <li>
              Built its data center inventory, analytics and ticket tracker modules (tracker shipped
              in 6 days); co-developed cloud resource and billing monitoring.
            </li>
          </ul>
          <h4 className="mt-4 font-semibold italic">Infrastructure and architecture</h4>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong>Terraform:</strong> brought{" "}
              <strong>93 live production resources across 19 types</strong> (network, security
              groups, servers, load balancer) under code with <strong>zero downtime</strong>,
              catching 4 near-incidents at plan time, and wrote the department&apos;s official
              Terraform guide.
            </li>
            <li>
              <strong>Kubernetes (in testing):</strong> co-architecting with a colleague the move
              of 10 services to one cluster per environment; staging (3 control-plane nodes, 2 zones)
              has tested backup restores and network policies.
            </li>
            <li>
              Design cloud architectures for leadership-led projects, focused on reliability, cost
              and fault tolerance.
            </li>
          </ul>

          <div className="mt-8">
            <Entry
              title="Frontend Developer Intern"
              date="Sept 2022 - May 2025"
              place="ICT Development Unit"
              where="Angeles City, Pampanga"
            />
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                Built 4+ web applications on REST APIs and WebSockets, and led frontend of a citizen
                health information system with signature-pad, fingerprint and webcam SDKs; made pages
                load faster by optimizing frontend assets.
              </li>
            </ul>
          </div>
        </Section>

        <Section id="projects" title="Projects">
          <Entry
            title={
              <>
                Portfolio on AWS <span className="font-normal">|</span>{" "}
                <em className="font-normal">gabrielgatbonton.com</em>
              </>
            }
            date="Dec 2026 - Present"
          />
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Static Next.js site in private <strong>S3</strong> behind <strong>CloudFront</strong>{" "}
              (OAC, security headers), <strong>Route 53</strong> and <strong>ACM</strong>, all in{" "}
              <strong>Terraform</strong>; <strong>GitHub Actions</strong> deploys via short-lived{" "}
              <strong>OIDC</strong> credentials.
            </li>
            <li>
              Contact form on <strong>API Gateway</strong>, <strong>Lambda</strong> and{" "}
              <strong>SES</strong>; the site costs under $1 a month, plus the domain.
            </li>
          </ul>
        </Section>

        <Section id="skills" title="Technical Skills">
          <dl className="space-y-2">
            {skills.map(([group, list]) => (
              <div key={group}>
                <dt className="inline font-semibold">{group}:</dt>{" "}
                <dd className="inline italic">{list}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="certifications" title="Certifications">
          <p>
            <strong>AWS Certified Cloud Practitioner</strong> (in progress, target Feb 2027);
            Certiport IT Specialist: <strong>Java</strong>, <strong>JavaScript</strong>,{" "}
            <strong>Python</strong> &amp; <strong>Databases</strong>
          </p>
        </Section>

        <Section id="education" title="Education">
          <Entry
            title="Systems Plus College Foundation"
            date="May 2025"
            place="Bachelor of Science in Computer Science, Magna Cum Laude"
            where="Angeles City, Pampanga"
          />
        </Section>
      </div>
    </>
  );
}
