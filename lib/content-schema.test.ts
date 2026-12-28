import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { listSlugs } from "./content";
import {
  assertCaseStudyLinks,
  assertSlugMatchesFile,
  caseStudyFrontmatterSchema,
  parseFrontmatter,
  workFrontmatterSchema,
} from "./content-schema";

const valid = {
  title: "Example",
  slug: "example-study",
  summary: "One-line outcome.",
  status: "in-testing",
  role: "Engineer",
  period: "2026",
  stack: ["Terraform"],
  featured: false,
  order: 1,
  keyNumber: { value: "93", label: "resources" },
  glance: {
    problem: "What was wrong.",
    did: "What I did.",
    results: [{ label: "Logins", before: "3", after: "1" }],
    role: "Sole developer.",
  },
};

describe("caseStudyFrontmatterSchema", () => {
  it("accepts valid frontmatter", () => {
    expect(parseFrontmatter(caseStudyFrontmatterSchema, valid, "x.mdx")).toEqual(valid);
  });

  it("rejects an unknown status", () => {
    expect(() =>
      parseFrontmatter(caseStudyFrontmatterSchema, { ...valid, status: "migrated" }, "x.mdx"),
    ).toThrow(/Invalid frontmatter in x\.mdx/);
  });

  it("rejects missing fields and unknown keys", () => {
    const { summary: _omit, ...missing } = valid;
    void _omit;
    expect(caseStudyFrontmatterSchema.safeParse(missing).success).toBe(false);
    expect(caseStudyFrontmatterSchema.safeParse({ ...valid, extra: 1 }).success).toBe(false);
  });

  it("accepts an https liveUrl only on live case studies", () => {
    const live = { ...valid, status: "live", liveUrl: "https://example.com" };
    expect(caseStudyFrontmatterSchema.safeParse(live).success).toBe(true);
    expect(
      caseStudyFrontmatterSchema.safeParse({ ...live, liveUrl: "http://example.com" }).success,
    ).toBe(false);
    expect(
      caseStudyFrontmatterSchema.safeParse({ ...live, status: "built" }).success,
    ).toBe(false);
  });

  it("rejects non-kebab-case slugs", () => {
    expect(caseStudyFrontmatterSchema.safeParse({ ...valid, slug: "Bad Slug" }).success).toBe(false);
  });
});

describe("keyNumber", () => {
  it("needs a value and a label", () => {
    const { keyNumber: _omit, ...missing } = valid;
    void _omit;
    expect(caseStudyFrontmatterSchema.safeParse(missing).success).toBe(false);
    expect(
      caseStudyFrontmatterSchema.safeParse({ ...valid, keyNumber: { value: "93" } }).success,
    ).toBe(false);
  });
});

describe("glance", () => {
  const withGlance = (glance: unknown) =>
    caseStudyFrontmatterSchema.safeParse({ ...valid, glance }).success;
  const { glance } = valid;
  const result = glance.results[0];

  it("is required", () => {
    const { glance: _omit, ...missing } = valid;
    void _omit;
    expect(() => parseFrontmatter(caseStudyFrontmatterSchema, missing, "x.mdx")).toThrow(/glance/);
  });

  it("needs a non-empty problem, did, role and results", () => {
    for (const field of ["problem", "did", "role", "results"]) {
      expect(withGlance({ ...glance, [field]: undefined })).toBe(false);
      expect(withGlance({ ...glance, [field]: "" })).toBe(false);
    }
  });

  it("takes 1 to 3 results", () => {
    for (const [count, ok] of [[0, false], [1, true], [3, true], [4, false]] as const) {
      expect(withGlance({ ...glance, results: Array(count).fill(result) })).toBe(ok);
    }
  });

  it("lets a result leave out before, but not label or after", () => {
    expect(withGlance({ ...glance, results: [{ label: "Tests", after: "2,900" }] })).toBe(true);
    expect(withGlance({ ...glance, results: [{ label: "Tests", before: "0" }] })).toBe(false);
    expect(withGlance({ ...glance, results: [{ before: "3", after: "1" }] })).toBe(false);
    expect(withGlance({ ...glance, results: [{ ...result, before: "" }] })).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(withGlance({ ...glance, extra: "x" })).toBe(false);
    expect(withGlance({ ...glance, results: [{ ...result, extra: "x" }] })).toBe(false);
  });
});

describe("assertSlugMatchesFile", () => {
  it("throws when the slug and file name differ", () => {
    expect(() => assertSlugMatchesFile("a", "b", "b.mdx")).toThrow(/Slug mismatch/);
    expect(() => assertSlugMatchesFile("a", "a", "a.mdx")).not.toThrow();
  });
});

describe("work caseStudy links", () => {
  const card = {
    title: "Example card",
    slug: "example-card",
    summary: "One line.",
    status: "live",
    area: "Infrastructure",
    stack: ["Terraform"],
    order: 1,
  };

  it("accepts a card with or without a caseStudy slug", () => {
    expect(workFrontmatterSchema.safeParse(card).success).toBe(true);
    expect(workFrontmatterSchema.safeParse({ ...card, caseStudy: "example-study" }).success).toBe(
      true,
    );
    expect(workFrontmatterSchema.safeParse({ ...card, caseStudy: "Not A Slug" }).success).toBe(
      false,
    );
  });

  it("throws when a caseStudy slug doesn't exist", () => {
    expect(() =>
      assertCaseStudyLinks([{ slug: "example-card", caseStudy: "missing-study" }], ["real-study"]),
    ).toThrow(/content\/work\/example-card\.mdx \("missing-study"\)/);
  });

  it("passes when every caseStudy exists, and ignores cards without one", () => {
    expect(() =>
      assertCaseStudyLinks(
        [{ slug: "a", caseStudy: "real-study" }, { slug: "b" }],
        ["real-study"],
      ),
    ).not.toThrow();
  });

  it("finds every caseStudy in content/work in content/case-studies", () => {
    const items = listSlugs("work").map((slug) => {
      const source = fs.readFileSync(path.join("content", "work", `${slug}.mdx`), "utf8");
      const match = source.match(/^caseStudy:\s*"([^"]+)"/m);
      return { slug, caseStudy: match?.[1] };
    });
    expect(items.some((item) => item.caseStudy)).toBe(true);
    expect(() => assertCaseStudyLinks(items, listSlugs("case-studies"))).not.toThrow();
  });
});

describe("work card screenshots", () => {
  const card = {
    title: "Example card",
    slug: "example-card",
    summary: "One line.",
    status: "live",
    area: "Public websites",
    stack: ["HTML"],
    order: 1,
  };
  const shot = { name: "website-home", alt: "A home page.", caption: "Home page." };

  it("is optional, and accepts screenshots exported by pnpm images", () => {
    expect(workFrontmatterSchema.safeParse(card).success).toBe(true);
    expect(workFrontmatterSchema.safeParse({ ...card, screenshots: [shot] }).success).toBe(true);
  });

  it("rejects an unknown name, a missing alt or caption, extra keys and an empty list", () => {
    const bad = [
      [{ ...shot, name: "not-exported" }],
      [{ ...shot, alt: "" }],
      [{ name: shot.name, alt: shot.alt }],
      [{ ...shot, width: 300 }],
      [],
    ];
    for (const screenshots of bad) {
      expect(workFrontmatterSchema.safeParse({ ...card, screenshots }).success).toBe(false);
    }
  });

  it("has every exported file the manifest lists in public/images", async () => {
    const manifest = (await import("./screenshots.generated.json")).default as Record<
      string,
      { widths: number[] }
    >;
    for (const [name, { widths }] of Object.entries(manifest)) {
      for (const w of widths) {
        for (const ext of ["avif", "webp", "jpg"]) {
          expect(fs.existsSync(path.join("public", "images", `${name}-${w}.${ext}`))).toBe(true);
        }
      }
    }
  });
});

describe("work card liveLink", () => {
  const card = {
    title: "Example card",
    slug: "example-card",
    summary: "One line.",
    status: "live",
    area: "Public websites",
    stack: ["HTML"],
    order: 1,
  };
  const liveLink = { url: "https://example.com", text: "Visit the website" };

  it("is optional, and accepts an https link with text on a live card", () => {
    expect(workFrontmatterSchema.safeParse(card).success).toBe(true);
    expect(workFrontmatterSchema.safeParse({ ...card, liveLink }).success).toBe(true);
  });

  it("is only allowed when status is live, like the case study liveUrl", () => {
    for (const status of ["built", "in-testing", "to-build"]) {
      const result = workFrontmatterSchema.safeParse({ ...card, status, liveLink });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.message).toBe("liveLink is only allowed when status is live");
    }
  });

  it("rejects a non-https url, missing text and extra keys", () => {
    const bad = [
      { ...liveLink, url: "http://example.com" },
      { url: liveLink.url },
      { ...liveLink, text: "" },
      { ...liveLink, newTab: true },
    ];
    for (const link of bad) {
      expect(workFrontmatterSchema.safeParse({ ...card, liveLink: link }).success).toBe(false);
    }
  });
});
