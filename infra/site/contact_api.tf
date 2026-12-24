# Contact form: CloudFront /api/* -> HTTP API -> Lambda -> SES.
# Build the bundle first: pnpm --filter contact-api build

locals {
  contact_function_name = "portfolio-contact"
  contact_from_address  = "no-reply@${local.domain}"
}

# A fixed file mode keeps the zip, and so its hash, the same on every machine.
data "archive_file" "contact_api" {
  type             = "zip"
  source_file      = "${path.module}/../../contact-api/dist/index.mjs"
  output_path      = "${path.module}/../../contact-api/dist/contact-api.zip"
  output_file_mode = "0644"
}

# Created before the function, so Lambda never makes one without a retention.
resource "aws_cloudwatch_log_group" "contact_api" {
  name              = "/aws/lambda/${local.contact_function_name}"
  retention_in_days = 14
}

data "aws_iam_policy_document" "contact_api_trust" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "contact_api" {
  name               = "portfolio-contact-api"
  description        = "Runs the contact form Lambda"
  assume_role_policy = data.aws_iam_policy_document.contact_api_trust.json
}

data "aws_iam_policy_document" "contact_api" {
  # Resource names the identities used to send. The recipient identity is
  # listed too because the account is in the SES sandbox. The conditions keep
  # it to one From address and one recipient either way.
  statement {
    sid     = "SendContactEmail"
    actions = ["ses:SendEmail"]
    resources = [
      aws_sesv2_email_identity.domain.arn,
      aws_sesv2_email_identity.recipient.arn,
    ]

    condition {
      test     = "StringEquals"
      variable = "ses:FromAddress"
      values   = [local.contact_from_address]
    }

    # Multi-valued: every To, Cc and Bcc address must match.
    condition {
      test     = "ForAllValues:StringEquals"
      variable = "ses:Recipients"
      values   = [var.contact_recipient]
    }
  }

  statement {
    sid       = "WriteOwnLogs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.contact_api.arn}:*"]
  }
}

resource "aws_iam_role_policy" "contact_api" {
  name   = "send-contact-email"
  role   = aws_iam_role.contact_api.id
  policy = data.aws_iam_policy_document.contact_api.json
}

resource "aws_lambda_function" "contact_api" {
  function_name    = local.contact_function_name
  description      = "Validates contact form messages and emails them through SES"
  role             = aws_iam_role.contact_api.arn
  runtime          = "nodejs24.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  filename         = data.archive_file.contact_api.output_path
  source_code_hash = data.archive_file.contact_api.output_base64sha256
  memory_size      = 128
  timeout          = 10

  # No reserved concurrency: Lambda keeps 100 units unreserved, so an account
  # limit of 10 leaves none to reserve. That limit of 10 and the API stage
  # throttling below already cap it.

  environment {
    variables = {
      FROM_ADDRESS = local.contact_from_address
      TO_ADDRESS   = var.contact_recipient
    }
  }

  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.contact_api.name
  }

  depends_on = [aws_iam_role_policy.contact_api]
}

resource "aws_apigatewayv2_api" "contact" {
  name          = "portfolio-contact"
  description   = "Contact form API, reached through CloudFront at /api/*"
  protocol_type = "HTTP"
  # No CORS: the form posts from the same origin, so the API sends no
  # Access-Control headers and browsers block cross-origin reads.
}

resource "aws_apigatewayv2_integration" "contact" {
  api_id                 = aws_apigatewayv2_api.contact.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.contact_api.invoke_arn
  payload_format_version = "2.0"
}

# CloudFront forwards the full path, so the route includes /api.
resource "aws_apigatewayv2_route" "contact" {
  api_id    = aws_apigatewayv2_api.contact.id
  route_key = "POST /api/contact"
  target    = "integrations/${aws_apigatewayv2_integration.contact.id}"
}

resource "aws_apigatewayv2_stage" "contact" {
  api_id      = aws_apigatewayv2_api.contact.id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    throttling_rate_limit  = 5
    throttling_burst_limit = 10
  }
}

resource "aws_lambda_permission" "contact_api" {
  statement_id  = "AllowContactRoute"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.contact_api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.contact.execution_arn}/*/POST/api/contact"
}
