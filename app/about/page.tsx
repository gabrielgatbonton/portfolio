import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Portrait } from "@/components/Portrait";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description: "From frontend to full stack to cloud.",
  path: "/about/",
});

const principles = [
  {
    title: "Plan for failure first.",
    body: "I ask what breaks when a server, a zone or a dependency goes away.",
  },
  {
    title: "Expose as little as possible.",
    body: "Private systems stay private, and each part gets only the access it needs.",
  },
  {
    title: "Choose the simplest thing that meets the need.",
    body: "Every extra service is one more thing to run and pay for.",
  },
  {
    title: "Make changes reviewable.",
    body: "Infrastructure lives in code, and nothing is applied without a plan someone has read.",
  },
];

const timeline = [
  { date: "Sept 2022", dateTime: "2022-09", text: "Frontend Developer Intern, ICT Development Unit, Angeles City" },
  { date: "May 2025", dateTime: "2025-05", text: "BS Computer Science, Magna Cum Laude, Systems Plus College Foundation" },
  { date: "July 2025", dateTime: "2025-07", text: "Joined Converge ICT Solutions, Converge Cloud" },
  { date: "Oct 2025", dateTime: "2025-10", text: "Official Converge Cloud website live" },
  { date: "Jan 2026", dateTime: "2026-01", text: "Internal operations platform in use" },
  { date: "Mar 2026", dateTime: "2026-03", text: "Public pricing calculator live" },
  { date: "Oct 2026", dateTime: "2026-10", text: "Calculator running across two availability zones" },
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
              I wanted to be a software engineer, and I thought that meant programming. I&apos;d
              interned as a frontend developer through college, finished my Computer Science degree
              in 2025, and expected my first job to be more of the same.
            </p>
            <p>
              Then I was referred to Converge ICT Solutions and applied for a role in its Converge
              Cloud group: Cloud Platform and Management Software Engineer. Cloud computing was at
              the core of the job, and I knew nothing about it.
            </p>
            <p>
              It didn&apos;t take long to see that programming is only the tip of the iceberg. Under
              every app I&apos;d written were networks, servers, security, deployments and costs, and
              someone had to decide how all of it fits together and what happens when a part fails.
            </p>
            <p>
              I couldn&apos;t have picked a better place to learn that. Converge Cloud is a local,
              sovereign public cloud, run in the Philippines. On a team of three engineers, guided by
              our managers, each of us owns our systems end to end, so I learned the cloud by being
              responsible for things running on it.
            </p>
            <p>
              Somewhere along the way I fell in love with it. I still love building software, and now
              I want to design what it runs on. That&apos;s why I&apos;m working toward becoming a
              Cloud Solutions Architect.
            </p>
          </div>
        </section>

        <section aria-labelledby="now">
          <h2 id="now" className="text-xl font-semibold">
            What I do now
          </h2>
          <div className="prose-doc mt-4">
            <p>
              I build and run Converge Cloud&apos;s public sites and internal tools, and I design
              cloud architectures for projects led by company leadership. I like making the case for
              a design as much as drawing it: what it solves, what it costs, and what we give up.
            </p>
            <p>
              What I want to do more of is help companies move their everyday work to the cloud, for
              the right reasons and at a sensible cost.
            </p>
          </div>
        </section>

        <section aria-labelledby="design">
          <h2 id="design" className="text-xl font-semibold">
            How I design
          </h2>
          <ul className="mt-4 grid gap-4 leading-7">
            {principles.map((p) => (
              <li key={p.title} className="border-l-2 border-accent pl-4">
                <strong className="font-semibold">{p.title}</strong> {p.body}
              </li>
            ))}
          </ul>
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

        <section aria-labelledby="skills">
          <h2 id="skills" className="text-xl font-semibold">
            Skills by layer
          </h2>
          <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {skills.map((s) => (
              <div key={s.layer}>
                <dt className="font-mono text-xs uppercase tracking-wide text-muted">{s.layer}</dt>
                <dd className="mt-1.5 leading-7">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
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
