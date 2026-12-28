import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Portrait } from "@/components/Portrait";
import { ToolList, type Tool } from "@/components/ToolList";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description: "From frontend to full stack to cloud.",
  path: "/about/",
});

const habits = [
  {
    title: "I start things.",
    body: (
      <>
        The <TextLink href="/case-studies/status-page/">status page system</TextLink> began as my own
        initiative: the public page, the staff screens and the backend.
      </>
    ),
  },
  {
    title: "I go past my job title.",
    body: "I was hired as a software engineer. I also design cloud architectures for projects led by company leadership.",
  },
  {
    title: "I test before I claim.",
    body: (
      <>
        I restored a real backup before calling the{" "}
        <TextLink href="/case-studies/kubernetes-platform/">Kubernetes</TextLink> recovery plan tested,
        and reading every plan caught four problems during the{" "}
        <TextLink href="/case-studies/terraform-import/">Terraform import</TextLink>.
      </>
    ),
  },
  {
    title: "I make things clear for others.",
    body: (
      <>
        I wrote the official <TextLink href="/case-studies/terraform-import/">Terraform guide</TextLink>{" "}
        for every team on the platform, and I work with marketing on the company website.
      </>
    ),
  },
];

const principles = [
  {
    title: "Plan for failure first.",
    body: (
      <>
        The <TextLink href="/case-studies/pricing-calculator-multi-az/">pricing calculator</TextLink>{" "}
        survives losing a zone.
      </>
    ),
  },
  {
    title: "Expose as little as possible.",
    body: (
      <>
        The public <TextLink href="/case-studies/status-page/">status page</TextLink> never exposes its
        backend.
      </>
    ),
  },
  {
    title: "Choose the simplest thing that meets the need.",
    body: (
      <>
        <TextLink href="/how-this-site-is-built/">This site</TextLink> is static, so no server sits
        idle, which saves both money and energy.
      </>
    ),
  },
  {
    title: "Make changes reviewable.",
    body: (
      <>
        Nothing is applied to <TextLink href="/case-studies/terraform-import/">production</TextLink>{" "}
        without a plan someone has read.
      </>
    ),
  },
];

/** Icons are in assets/icons. AWS has no icon because AWS restricts how its logo is used. */
const tools: Tool[] = [
  { name: "TypeScript", icon: "typescript" },
  { name: "React", icon: "react" },
  { name: "Next.js", icon: "nextdotjs" },
  { name: "Python", icon: "python" },
  { name: "Django", icon: "django" },
  { name: "PostgreSQL", icon: "postgresql" },
  { name: "Terraform", icon: "terraform" },
  { name: "Kubernetes", icon: "kubernetes", note: "(in testing)" },
  { name: "GitHub Actions", icon: "githubactions" },
  { name: "GitLab CI/CD", icon: "gitlab" },
  { name: "AWS" },
];

const timeline = [
  { date: "May 2025", dateTime: "2025-05", text: "BS Computer Science, Magna Cum Laude, Systems Plus College Foundation" },
  { date: "July 2025", dateTime: "2025-07", text: "Joined Converge ICT Solutions, Converge Cloud" },
  { date: "Oct 2025", dateTime: "2025-10", text: "Official Converge Cloud website live" },
  { date: "Mar 2026", dateTime: "2026-03", text: "Public pricing calculator live" },
  { date: "Nov 2026", dateTime: "2026-11", text: "93 production resources under Terraform" },
  { date: "Dec 2026", dateTime: "2026-12", text: "Kubernetes staging cluster built; this site launched on AWS" },
  { date: "Next, Feb 2027", dateTime: "2027-02", text: "AWS Certified Cloud Practitioner (target)", next: true },
];

/** From the resume's skills, grouped by layer. No levels or ratings. */
const skills = [
  {
    layer: "Frontend",
    items: ["TypeScript", "JavaScript", "HTML", "CSS", "Next.js", "React", "Redux Toolkit", "Mantine"],
  },
  {
    layer: "Backend",
    items: ["Python", "Django", "REST APIs", "API Gateway", "SQL", "PostgreSQL", "Redis", "SES"],
  },
  {
    layer: "Networking",
    items: ["VPC", "NAT", "security groups", "ACLs", "load balancing", "Route 53", "CloudFront"],
  },
  {
    layer: "Compute, storage and scaling",
    items: ["Multi-AZ", "auto scaling", "Kubernetes (in testing)", "Lambda", "S3"],
  },
  {
    layer: "Security",
    items: ["WAF", "IAM Identity Center", "OIDC", "ACM"],
  },
  {
    layer: "Delivery and operations",
    items: ["Terraform", "GitLab CI/CD", "GitHub Actions", "Linux"],
  },
];

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-accent underline underline-offset-[3px]">
      {children}
    </Link>
  );
}

function PointList({ points }: { points: { title: string; body: ReactNode }[] }) {
  return (
    <ul className="mt-4 grid gap-4 leading-7">
      {points.map((p) => (
        <li key={p.title} className="border-l-2 border-accent pl-4">
          <strong className="font-semibold">{p.title}</strong> {p.body}
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About" />
      <div className="grid gap-12">
        <section aria-labelledby="path" className="flow-root">
          {/* Gabriel looks toward the left of the frame, so on desktop the photo sits right of the text. */}
          <div className="mb-8 w-52 sm:float-right sm:mb-4 sm:ml-8 sm:w-56">
            <Portrait
              name="portrait-about"
              alt="Gabriel Gatbonton seated in a gray suit and tie, arms folded on his knee, smiling and looking off to the side."
              sizes="(min-width: 640px) 14rem, 13rem"
            />
          </div>
          <h2 id="path" className="text-xl font-semibold">
            How I got here
          </h2>
          <div className="prose-doc mt-4">
            <p>
              I wanted to be a software engineer, and I thought that meant programming. After my
              Computer Science degree in 2025, I was referred to a cloud role at Converge ICT
              Solutions. I knew nothing about cloud.
            </p>
            <p>
              I soon saw that programming is only the tip of the iceberg. Under every app are
              networks, servers, security and costs, and someone has to decide how they fit together.
              I learned that by owning systems end to end on Converge Cloud, a local, sovereign public
              cloud in the Philippines.
            </p>
            <p>
              I still love building software. Now I also want to design what it runs on.
            </p>
          </div>
        </section>

        <section aria-labelledby="next">
          <h2 id="next" className="text-xl font-semibold">
            Where I&apos;m going
          </h2>
          <div className="prose-doc mt-4">
            <p>
              I want to be a Solutions Architect whose cloud designs are used well beyond the
              Philippines, and to be known for solutions that make technology more useful to people.
              I also want to grow into AI engineering along the way.
            </p>
          </div>
        </section>

        <section aria-labelledby="work">
          <h2 id="work" className="text-xl font-semibold">
            How I work
          </h2>
          <PointList points={habits} />
        </section>

        <section aria-labelledby="design">
          <h2 id="design" className="text-xl font-semibold">
            How I design
          </h2>
          <p className="mt-4 leading-7">
            These aren&apos;t my inventions. They&apos;re common practice, and they line up with the
            AWS Well-Architected Framework. What matters is applying them:
          </p>
          <PointList points={principles} />
        </section>

        <section aria-labelledby="skills">
          <h2 id="skills" className="text-xl font-semibold">
            Main tools and skills
          </h2>
          <h3 className="mt-6 mb-4 font-semibold">Main tools</h3>
          <ToolList tools={tools} />
          <h3 className="mt-8 font-semibold">Skills by layer</h3>
          <dl className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {skills.map((s) => (
              <div key={s.layer}>
                <dt className="font-mono text-xs uppercase tracking-wide text-muted">{s.layer}</dt>
                <dd className="mt-1.5 leading-7">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="timeline">
          <h2 id="timeline" className="text-xl font-semibold">
            Timeline
          </h2>
          <ol className="mt-6 border-l border-border">
            {timeline.map((t) => (
              <li key={t.date} className="relative pb-6 pl-6 last:pb-0">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 ${
                    t.next ? "border-accent bg-background" : "border-accent bg-accent"
                  }`}
                />
                <time dateTime={t.dateTime} className="block font-mono text-xs text-muted">
                  {t.date}
                </time>
                <span className="mt-1 block">{t.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="learning">
          <h2 id="learning" className="text-xl font-semibold">
            Current AWS study
          </h2>
          <div className="prose-doc mt-4">
            <p>
              I&apos;m studying for the AWS Certified Cloud Practitioner exam, aiming to sit it in
              February 2027, and the Solutions Architect – Associate comes next. This site is part
              of that practice: it runs on S3, CloudFront and Terraform, and{" "}
              <Link href="/how-this-site-is-built/">How this site is built</Link> explains every
              decision.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
