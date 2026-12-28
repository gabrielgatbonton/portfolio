# CLAUDE.md — Gabriel Gatbonton portfolio

@AGENTS.md
(Next.js's generated guide to its version-matched docs. Follow it for Next.js APIs; this file wins on project rules.)

Personal portfolio of Gabriel Gatbonton.

The site must prove how Gabriel **designs** systems. Architecture case studies with diagrams and trade-offs come first. Everything else supports them.

## Stack
- Next.js (App Router, latest stable) + TypeScript (strict) + React.
- Static export only: `output: 'export'` in `next.config.ts`. No API routes, no ISR, no middleware, no server actions. `images.unoptimized: true`.
- MDX for case studies and notes (`@next/mdx` or `next-mdx-remote`), typed frontmatter validated with Zod at build time.
- Tailwind CSS. Fonts via `next/font` (Inter or Geist for text, Geist Mono or JetBrains Mono for numbers, labels and code).
- Package manager: pnpm. Node LTS.
- Tests: Vitest for utilities and frontmatter validation; Playwright smoke test for every route; Lighthouse CI.

## Commands
- `pnpm dev`: local dev server
- `pnpm build`: static export to `out/`
- `pnpm lint` / `pnpm typecheck` / `pnpm test`

## Layout
```
app/                 routes: / , /case-studies, /case-studies/[slug], /work, /about, /resume, /how-this-site-is-built, /contact
content/case-studies/*.mdx
content/work/*.mdx
components/          UI (CaseStudyCard, StatusBadge, DecisionTable, Diagram, Metric)
public/diagrams/     SVG architecture diagrams (one style, see Design)
public/resume.pdf    current CV
infra/               Terraform (see Infrastructure)
contact-api/         Lambda for the contact form (TypeScript)
.github/workflows/   CI and deploy
```

## Pages
- Home: role line and a short intro that links to How this site is built, four "Before and after" tiles that link to case studies, the 4 featured cards (the first four on the Case studies page), links to resume, LinkedIn, GitHub, contact.
- Case studies: 4 to 6 deep write-ups (template below), plus a card for How this site is built (`siteCard` in `lib/cards.ts`). Order: pricing calculator, this site on AWS, Terraform import, status page, operations platform, Kubernetes. `order` sets it, and only the first four are `featured`.
- Work: the full project list: systems Gabriel has built or helped build, grouped by area. A card with a case study links to it ("Read the case study").
- About, in this order: how Gabriel got here, where he's going, how he works (four points), how he designs, main tools (icons from Simple Icons, copied into `assets/icons/`; AWS is text only) and skills by layer (no levels or ratings), a timeline, and current AWS study. The 2025 CS degree and Magna Cum Laude appear in the timeline, which replaces a separate education section.
- Resume: the full resume as readable HTML, with the PDF download at the top. Its text matches `public/resume.pdf` word for word; change both together.
- How this site is built: this repo's AWS architecture, Terraform, monthly cost, Lighthouse scores.
- Contact: form backed by the contact API, plus an email link fallback.

## Case study template (every case study, in this order)
An "At a glance" box (from the `glance` frontmatter) comes directly under the title, before these sections.

1. Context: who it served and why it mattered (2 to 3 sentences).
2. Constraints: what the platform, team or budget would not allow.
3. Architecture: one diagram; for non-AWS work also an "AWS equivalent" view.
4. Key decisions and trade-offs: table of chosen option, rejected option, why.
5. Results: only numbers Gabriel has confirmed.
6. What I'd do differently: one honest paragraph.
7. Stack and my role.

Frontmatter: `title`, `slug`, `summary` (one-line outcome), `status` (`live` | `built` | `in-testing` | `to-build`), `role`, `period`, `stack[]`, `featured`, `order`, `keyNumber` (`value` and `label`: one confirmed figure shown on the case study card), `glance` (`start` (shown as "Starting point"), `did`, `role`, and 1 to 3 `results`, each with `label`, `after` and an optional `before`; mark planned or estimated values in the text), and `liveUrl` (only for live public products). Each card also shows a preview of `public/diagrams/<slug>.svg`.

Work card frontmatter (`content/work/*.mdx`): `title`, `slug`, `summary`, `status`, `area`, `stack[]`, `order`, and optional `caseStudy` (a case study slug). The build fails if `caseStudy` names a case study that doesn't exist. Within each area, cards with a case study come first.

## Writing style
- No commit counts, no school projects, no skill-level bars.
- Voice: first person, plain and human, short sentences. No buzzword stacks. The resume is the exception: it keeps resume style (no first person), exactly as in the PDF.

## Design
- Calm and doc-like: single reading column (~70ch) with wide breakouts for diagrams; generous whitespace.
- Light and dark mode. One accent: navy close to `#1c4587` (matches the CV).
- Diagrams: one consistent SVG style; accent marks "the part I built"; official AWS icons on AWS views only.
- Status badges: Live (green), In testing (amber), Built (blue), To build (neutral). Always show the word; text contrast at least 4.5:1 in light and dark. The Case studies and Work pages show a one-line key under the intro. These are the only colors besides the accent.
- Minimal motion: hover states only. Respect `prefers-reduced-motion`.
- Accessibility: WCAG 2.2 AA, semantic headings, alt text on every diagram describing the architecture.
- Budgets: Lighthouse 95+ in all four categories; keep JS small (prefer Server Components at build time).
- SEO: metadata per page, Open Graph images, `sitemap.xml`, `robots.txt`, canonical URLs on the new domain.

## Infrastructure (infra/)
- Terraform, AWS provider pinned. Remote state in S3 with native locking (`use_lockfile = true`), versioned and encrypted bucket. Bootstrap state bucket in its own small stack.
- Site: private S3 bucket (Block Public Access on, no website hosting) -> CloudFront with Origin Access Control -> Route 53 alias records (apex + www redirect).
- ACM certificate in **us-east-1** (required by CloudFront), DNS-validated.
- CloudFront Function (viewer request): rewrite `/path` and `/path/` to `/path/index.html`; redirect `www` to apex.
- Response headers policy: HSTS, CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
- Caching: long TTL + immutable for `/_next/static/*`; short TTL for HTML.
- Custom 404 from `out/404.html`.
- Pricing: CloudFront flat-rate Free plan if the account is eligible (Free Tier accounts are not); otherwise pay-as-you-go. AWS Budgets alert at a low monthly threshold.
- Domain: registered manually in Route 53 (paid, one-time step by Gabriel). Terraform manages the hosted zone records, not the registration.
- Never commit secrets, state files, `.tfvars` with secrets, or AWS account IDs in public docs.

## Contact form (contact-api/)
- API Gateway HTTP API -> Lambda (TypeScript, Node LTS runtime) -> SES email to Gabriel.
- Validate input with Zod; honeypot field; API Gateway throttling; CORS limited to the site's domain.
- SES identity verified for the domain; sending only to Gabriel's own address.
- Least-privilege IAM: Lambda may only `ses:SendEmail` from the verified identity.

## CI/CD (GitHub Actions)
- On PR: lint, typecheck, unit tests, build, Playwright, Lighthouse CI, `terraform fmt -check` and `terraform validate`, `terraform plan` posted as a comment.
- On push to `main`: build, `aws s3 sync out/ s3://<bucket> --delete` (HTML with short cache headers, hashed assets with immutable), CloudFront invalidation of HTML paths.
- AWS auth via GitHub OIDC role, scoped to this repo and branch. No long-lived AWS keys.
- Apply runs locally from a reviewed saved plan (`terraform plan -out=tfplan`, then `terraform apply tfplan`); an infra CI pipeline with manual approval is planned.

## Old site redirect
- Old site: `gabrielgatbonton.github.io` (GitHub Pages, cannot send 301).
- After the new domain is live, replace the old repo's content with an `index.html` and `404.html` that each have a canonical link, `<meta http-equiv="refresh">` and a JS redirect to the new domain (preserving path where possible), plus a visible link.

## Working agreements for Claude
- Ask before adding dependencies beyond the stack above.
- Keep the build static: anything needing a server goes in `contact-api/` or is rejected.
- Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build` before calling a change done.
- Never write case study facts that are not in Gabriel's material; mark gaps with `TODO(gabriel):`.
- Commits, branches and pull requests follow `CONTRIBUTING.md` (Conventional Commits).
