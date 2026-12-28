import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { siteCard } from "@/lib/cards";
import { CaseStudyCard } from "./CaseStudyCard";

const study = { ...siteCard, slug: "status-page", href: undefined };

describe("CaseStudyCard", () => {
  it("links a case study to its own page", () => {
    expect(renderToStaticMarkup(<CaseStudyCard study={study} />)).toMatch(
      /href="\/case-studies\/status-page\/?"/,
    );
  });

  it("links the site card to How this site is built, with its diagram and key number", () => {
    const html = renderToStaticMarkup(<CaseStudyCard study={siteCard} />);
    expect(html).toMatch(/href="\/how-this-site-is-built\/?"/);
    expect(html).not.toContain("/case-studies/");
    expect(html).toContain('id="how-this-site-is-built-arrow"');
    expect(html).toMatch(/>0<\/span>.*long-lived AWS keys/);
  });
});
