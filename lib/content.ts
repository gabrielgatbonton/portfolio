import fs from "node:fs";
import path from "node:path";
import type { MDXContent } from "mdx/types";
import {
  assertCaseStudyLinks,
  assertSlugMatchesFile,
  caseStudyFrontmatterSchema,
  parseFrontmatter,
  workFrontmatterSchema,
  type CaseStudyFrontmatter,
  type WorkFrontmatter,
} from "./content-schema";

const CONTENT_DIR = path.join(process.cwd(), "content");

type MdxModule = { default: MDXContent; frontmatter?: unknown };

export function listSlugs(collection: "case-studies" | "work"): string[] {
  const dir = path.join(CONTENT_DIR, collection);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .sort();
}

export type CaseStudy = CaseStudyFrontmatter & { Content: MDXContent };
export type WorkItem = WorkFrontmatter & { Content: MDXContent };

export async function getCaseStudy(fileSlug: string): Promise<CaseStudy> {
  const mod = (await import(`@/content/case-studies/${fileSlug}.mdx`)) as MdxModule;
  const file = `content/case-studies/${fileSlug}.mdx`;
  const fm = parseFrontmatter(caseStudyFrontmatterSchema, mod.frontmatter, file);
  assertSlugMatchesFile(fm.slug, fileSlug, file);
  return { ...fm, Content: mod.default };
}

export async function getAllCaseStudies(): Promise<CaseStudy[]> {
  const all = await Promise.all(listSlugs("case-studies").map(getCaseStudy));
  return all.sort((a, b) => a.order - b.order);
}

export async function getWorkItem(fileSlug: string): Promise<WorkItem> {
  const mod = (await import(`@/content/work/${fileSlug}.mdx`)) as MdxModule;
  const file = `content/work/${fileSlug}.mdx`;
  const fm = parseFrontmatter(workFrontmatterSchema, mod.frontmatter, file);
  assertSlugMatchesFile(fm.slug, fileSlug, file);
  return { ...fm, Content: mod.default };
}

export async function getAllWork(): Promise<WorkItem[]> {
  const all = await Promise.all(listSlugs("work").map(getWorkItem));
  assertCaseStudyLinks(all, listSlugs("case-studies"));
  return all.sort((a, b) => a.order - b.order);
}
