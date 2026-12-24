# gabrielgatbonton.com

My portfolio: architecture case studies of systems I've designed and built,
with diagrams, trade-offs and results. Live at https://gabrielgatbonton.com.

## Architecture

- **Site:** a static Next.js export (App Router, TypeScript). Content is MDX,
  with frontmatter validated by Zod at build time.
- **Hosting:** a private S3 bucket behind CloudFront with Origin Access Control.
  A CloudFront Function handles clean URLs and the `www` redirect, and a
  response headers policy adds security headers. Route 53 serves DNS and ACM
  provides the certificate.
- **Contact form:** CloudFront sends `/api/*` to an API Gateway HTTP API, which
  runs a Lambda function that emails the message through SES.
- **Infrastructure as code:** the site's hosting, DNS records, contact form and
  deploy role are defined in Terraform, in `infra/`. The domain registration and
  account sign-in were set up in the AWS console.

The full write-up, with decisions and costs, is at
https://gabrielgatbonton.com/how-this-site-is-built/.

## Commands

```sh
pnpm install
pnpm dev         # local dev server
pnpm lint
pnpm typecheck
pnpm test
pnpm build       # static export to out/
```

## How it deploys

- Pull requests run lint, typecheck, tests and the build.
- Every push to `main` runs the same checks. GitHub Actions then signs in to AWS
  through OIDC, with no stored keys, and uploads the build to S3. Hashed assets
  go first with a one-year cache, then pages with a short cache, and then the
  CloudFront cache is invalidated.
- Infrastructure changes are applied by hand from a reviewed, saved Terraform
  plan. See `infra/README.md`.

## License

All rights reserved. See `LICENSE`.
