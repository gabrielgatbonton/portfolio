# Infrastructure

| Stack       | Creates                                                          | State                                   |
| ----------- | ---------------------------------------------------------------- | --------------------------------------- |
| `bootstrap` | The S3 bucket that holds Terraform state                         | Local for the first apply, then S3      |
| `site`      | Site bucket, CloudFront, certificate, DNS records, deploy role, contact API, SES | S3                        |

Both stacks run in `ap-southeast-1` and need Terraform 1.10 or later. Credentials
come from `AWS_PROFILE`, so set it in your shell first.

## First run: bootstrap

The stack stores its state in the bucket it creates, so it starts with local state.

1. Comment out the `backend "s3"` block in `versions.tf`, then create the bucket
   from a saved plan:

   ```sh
   cd infra/bootstrap
   terraform init
   terraform plan -out=bootstrap.tfplan
   terraform apply bootstrap.tfplan
   ```

2. Restore the `backend "s3"` block, then move the state:

   ```sh
   terraform init -migrate-state
   terraform plan
   ```

   The plan should report no changes. Then delete the local `terraform.tfstate*` files.

## Site

The deploy role trusts this repository by name and numeric ID. Both IDs are public
and set as defaults in `infra/site/variables.tf`. If the repository is recreated,
look up the new ones (`id` and `owner.id`) at
`https://api.github.com/repos/gabrielgatbonton/portfolio`.

The contact API's Lambda is zipped from `contact-api/dist/`, so build it first,
from the repository root:

```sh
pnpm --filter contact-api build
```

```sh
cd infra/site
terraform init
terraform plan -out=site.tfplan
terraform apply site.tfplan
```

The domain is registered by hand in Route 53, which also creates its hosted zone.
Terraform only looks the zone up and adds records to it. The first apply waits a
few minutes while ACM validates the certificate.

An AWS account can hold only one GitHub OIDC provider. If the account already has
one, import it instead of creating it.

## Contact form

`/api/*` on the CloudFront distribution goes to an API Gateway HTTP API, which runs
the `portfolio-contact` Lambda. The Lambda emails each message through SES. Lambda
code ships with `terraform apply`, not with the GitHub Actions deploy.

After the first apply:

1. Open the verification email SES sends to the recipient address
   (`contact_recipient` in `variables.tf`) and click the link. The account is in the
   SES sandbox, which sends only to verified addresses.
2. Check that DKIM is verified. Route 53 already has the three CNAMEs, so this
   usually takes a few minutes:

   ```sh
   aws sesv2 get-email-identity --email-identity gabrielgatbonton.com \
     --query 'DkimAttributes.Status'
   ```

3. Send a test message from `/contact/` on the live site.

The API never returns 403 or 404. The distribution replaces those with the site's
HTML 404 page, and the form treats any response that isn't JSON as an error.

### Known trade-offs

- **The API's own URL bypasses CloudFront.** HTTP APIs keep their `execute-api`
  endpoint and can't use WAF or resource policies. A secret header from CloudFront
  would not help much, because the CloudFront path has no WAF either. What limits
  abuse: stage throttling (5 requests a second, burst 10), the account's Lambda
  concurrency limit, and the SES sandbox, which lets the function email only the
  recipient. The worst case is capped spam to my own inbox.
- **No reserved concurrency.** The account limit is 10 concurrent executions, and
  Lambda keeps 100 unreserved, so nothing can be reserved. The account limit and
  the stage throttling cap the function instead.
- **DMARC is `p=none` with no `rua`.** Gmail doesn't accept reports for other
  domains, so reports to it would be dropped. Tighten the policy once DKIM has been
  passing for a while.
