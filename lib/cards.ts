import type { CaseStudyFrontmatter } from "./content-schema";

/** What a card shows. `href` is only for cards that don't lead to a case study page. */
export type CardData = Pick<
  CaseStudyFrontmatter,
  "slug" | "title" | "summary" | "status" | "period" | "keyNumber" | "featured" | "order"
> & { href?: string };

/** This site's own AWS architecture, shown next to the case studies. Its page isn't an MDX case study. */
export const siteCard: CardData = {
  slug: "how-this-site-is-built",
  href: "/how-this-site-is-built/",
  title: "Running this site on AWS for under $1 a month, plus the domain",
  summary:
    "A private S3 bucket behind CloudFront, a serverless contact form, everything in Terraform, and deploys with no stored AWS keys.",
  status: "live",
  period: "Dec 2026 to present",
  keyNumber: { value: "0", label: "long-lived AWS keys" },
  featured: true,
  order: 2,
};

export function sortCards<T extends Pick<CardData, "order">>(cards: T[]): T[] {
  return [...cards].sort((a, b) => a.order - b.order);
}
