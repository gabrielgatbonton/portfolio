output "site_domain" {
  description = "Custom domain the site is served from."
  value       = local.domain
}

output "site_url" {
  description = "CloudFront's own URL, for checking the site without the custom domain."
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "site_bucket" {
  description = "Target of the deploy sync."
  value       = aws_s3_bucket.site.bucket
}

output "distribution_id" {
  description = "Distribution to invalidate after a deploy."
  value       = aws_cloudfront_distribution.site.id
}

output "contact_api_endpoint" {
  description = "The API's own URL, for testing without CloudFront."
  value       = aws_apigatewayv2_api.contact.api_endpoint
}

output "deploy_role_arn" {
  description = "Role GitHub Actions assumes. Contains the AWS account ID, so store it as a repository secret."
  value       = aws_iam_role.deploy.arn
}
