# Email for the contact form. The account stays in the SES sandbox: it can
# send only to verified identities, which is all the form needs.

resource "aws_sesv2_email_identity" "domain" {
  email_identity = local.domain

  # Easy DKIM: SES holds the key and rotates it.
  dkim_signing_attributes {
    next_signing_key_length = "RSA_2048_BIT"
  }
}

# Easy DKIM always issues three tokens. count, not for_each: the tokens aren't
# known until the identity exists, and for_each needs its keys at plan time.
resource "aws_route53_record" "dkim" {
  count = 3

  zone_id = data.aws_route53_zone.site.zone_id
  name    = "${aws_sesv2_email_identity.domain.dkim_signing_attributes[0].tokens[count.index]}._domainkey.${local.domain}"
  type    = "CNAME"
  ttl     = 1800
  records = ["${aws_sesv2_email_identity.domain.dkim_signing_attributes[0].tokens[count.index]}.dkim.amazonses.com"]
}

# Monitor only for now. No rua: Gmail doesn't publish the record that lets
# another domain send reports to it, so they would be dropped.
resource "aws_route53_record" "dmarc" {
  zone_id = data.aws_route53_zone.site.zone_id
  name    = "_dmarc.${local.domain}"
  type    = "TXT"
  ttl     = 300
  records = ["v=DMARC1; p=none"]
}

# The sandbox also requires the recipient to be verified. SES emails a link
# to this address after the first apply.
resource "aws_sesv2_email_identity" "recipient" {
  email_identity = var.contact_recipient
}
