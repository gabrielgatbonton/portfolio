locals {
  # functions/rewrite.js repeats this name: CloudFront Functions can't read variables.
  domain       = "gabrielgatbonton.com"
  domain_names = toset([local.domain, "www.${local.domain}"])
}

# Route 53 created this zone when the domain was registered. Read only, so
# Terraform can never destroy it.
data "aws_route53_zone" "site" {
  name         = local.domain
  private_zone = false
}

# CloudFront only accepts ACM certificates from us-east-1.
resource "aws_acm_certificate" "site" {
  provider = aws.us_east_1

  domain_name               = local.domain
  subject_alternative_names = ["www.${local.domain}"]
  validation_method         = "DNS"

  # A replacement must exist before CloudFront can let go of the old one.
  lifecycle {
    create_before_destroy = true
  }
}

# Keep these records: ACM checks them again at every renewal.
resource "aws_route53_record" "certificate_validation" {
  for_each = {
    for option in aws_acm_certificate.site.domain_validation_options : option.domain_name => {
      name   = option.resource_record_name
      type   = option.resource_record_type
      record = option.resource_record_value
    }
  }

  zone_id = data.aws_route53_zone.site.zone_id
  name    = each.value.name
  type    = each.value.type
  ttl     = 300
  records = [each.value.record]
}

# Creates nothing in AWS. It waits until ACM has issued the certificate.
resource "aws_acm_certificate_validation" "site" {
  provider = aws.us_east_1

  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [for record in aws_route53_record.certificate_validation : record.fqdn]
}

resource "aws_route53_record" "site_ipv4" {
  for_each = local.domain_names

  zone_id = data.aws_route53_zone.site.zone_id
  name    = each.value
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "site_ipv6" {
  for_each = local.domain_names

  zone_id = data.aws_route53_zone.site.zone_id
  name    = each.value
  type    = "AAAA"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

# All TXT values for the apex live in this one record set: Route 53 allows only
# one TXT set per name. No SPF for the contact form: SES sends with its own
# MAIL FROM domain, so DMARC passes on DKIM alignment (see ses.tf).
resource "aws_route53_record" "apex_txt" {
  zone_id = data.aws_route53_zone.site.zone_id
  name    = local.domain
  type    = "TXT"
  ttl     = 300

  records = [
    "google-site-verification=OrZFfCQGSNeFYKk7av9FzzXpBX9iLBNNFET09DoLQ-8",
  ]
}
