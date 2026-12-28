import { z } from "zod";
import screenshots from "./screenshots.generated.json";

export const STATUSES = ["live", "built", "in-testing", "to-build"] as const;
export const statusSchema = z.enum(STATUSES);
export type Status = z.infer<typeof statusSchema>;

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase kebab-case");

/** Public URL of a live product: https only. */
const liveUrlSchema = z.url({ protocol: /^https$/ });

/** A live link is only allowed on content whose status is live. */
const isLiveOrNoLink = (fm: { status: Status }, link: unknown) => !link || fm.status === "live";
const onlyWhenLive = (field: string) => ({
  message: `${field} is only allowed when status is live`,
  path: [field],
});

/** The "At a glance" box. A result with a `before` is shown as before → after. */
const glanceSchema = z
  .object({
    problem: z.string().min(1),
    did: z.string().min(1),
    results: z
      .array(
        z
          .object({
            label: z.string().min(1),
            before: z.string().min(1).optional(),
            after: z.string().min(1),
          })
          .strict(),
      )
      .min(1)
      .max(3),
    role: z.string().min(1),
  })
  .strict();

/** Frontmatter for content/case-studies/*.mdx (see CLAUDE.md). */
export const caseStudyFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    slug: slugSchema,
    summary: z.string().min(1),
    status: statusSchema,
    role: z.string().min(1),
    period: z.string().min(1),
    stack: z.array(z.string().min(1)),
    featured: z.boolean(),
    order: z.number().int().nonnegative(),
    /** One confirmed figure for the case study card, e.g. value "93", label "production resources". */
    keyNumber: z
      .object({ value: z.string().min(1), label: z.string().min(1) })
      .strict(),
    glance: glanceSchema,
    /** Public URL of the product, only for public products that are live. */
    liveUrl: liveUrlSchema.optional(),
  })
  .strict()
  .refine((fm) => isLiveOrNoLink(fm, fm.liveUrl), onlyWhenLive("liveUrl"));
export type CaseStudyFrontmatter = z.infer<typeof caseStudyFrontmatterSchema>;

/** Frontmatter for content/work/*.mdx: short cards grouped by area. */
export const workFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    slug: slugSchema,
    summary: z.string().min(1),
    status: statusSchema,
    area: z.string().min(1),
    stack: z.array(z.string().min(1)),
    order: z.number().int().nonnegative(),
    /** Slug of the case study this card links to. Must exist: see assertCaseStudyLinks. */
    caseStudy: slugSchema.optional(),
    /** Optional small screenshots on the card. Each name must be exported by `pnpm images`. */
    screenshots: z
      .array(
        z
          .object({
            name: z.enum(Object.keys(screenshots) as [keyof typeof screenshots]),
            alt: z.string().min(1),
            caption: z.string().min(1),
          })
          .strict(),
      )
      .min(1)
      .optional(),
    /** Link to the live public product, with its link text. Only on live cards. */
    liveLink: z.object({ url: liveUrlSchema, text: z.string().min(1) }).strict().optional(),
  })
  .strict()
  .refine((fm) => isLiveOrNoLink(fm, fm.liveLink), onlyWhenLive("liveLink"));
export type WorkFrontmatter = z.infer<typeof workFrontmatterSchema>;

/**
 * Parse frontmatter and throw a readable error naming the file.
 * Runs at build time, so a bad file fails `pnpm build`.
 */
export function parseFrontmatter<T extends z.ZodType>(
  schema: T,
  data: unknown,
  file: string,
): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `Invalid frontmatter in ${file}:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/**
 * Every work card's caseStudy must name an existing case study.
 * Runs at build time, so a broken link fails `pnpm build`.
 */
export function assertCaseStudyLinks(
  items: Pick<WorkFrontmatter, "slug" | "caseStudy">[],
  caseStudySlugs: readonly string[],
) {
  const known = new Set(caseStudySlugs);
  const broken = items.filter((item) => item.caseStudy && !known.has(item.caseStudy));
  if (broken.length > 0) {
    throw new Error(
      `Unknown caseStudy in ${broken
        .map((item) => `content/work/${item.slug}.mdx ("${item.caseStudy}")`)
        .join(", ")}. It must match a file in content/case-studies/.`,
    );
  }
}

/** The file name (without .mdx) must match the frontmatter slug. */
export function assertSlugMatchesFile(slug: string, fileSlug: string, file: string) {
  if (slug !== fileSlug) {
    throw new Error(
      `Slug mismatch in ${file}: frontmatter slug "${slug}" must equal file name "${fileSlug}".`,
    );
  }
}
