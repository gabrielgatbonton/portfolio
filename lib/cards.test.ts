import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sortCards, siteCard } from "./cards";
import { listSlugs } from "./content";

/** order and featured as written in each case study's frontmatter. */
const studies = listSlugs("case-studies").map((slug) => {
  const mdx = fs.readFileSync(path.join(process.cwd(), `content/case-studies/${slug}.mdx`), "utf8");
  return {
    slug,
    order: Number(/^order: (\d+)/m.exec(mdx)?.[1]),
    featured: /^featured: true/m.test(mdx),
  };
});
const cards = sortCards([...studies, siteCard]);

describe("case study cards", () => {
  it("puts this site on AWS second, after the pricing calculator", () => {
    expect(cards.map((c) => c.slug)).toEqual([
      "pricing-calculator-multi-az",
      "how-this-site-is-built",
      "terraform-import",
      "status-page",
      "operations-platform",
      "kubernetes-platform",
    ]);
  });

  it("features the first four, which Home shows", () => {
    expect(cards.map((c) => c.featured)).toEqual([true, true, true, true, false, false]);
  });
});
