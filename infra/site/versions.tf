terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    # Zips the contact API bundle.
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.7"
    }
  }

  backend "s3" {
    bucket       = "gabrielgatbonton-portfolio-tfstate"
    key          = "site/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true
  }
}

# Credentials come from AWS_PROFILE. Never set a profile or keys here.
provider "aws" {
  region = "ap-southeast-1"

  default_tags {
    tags = {
      project = "portfolio"
    }
  }
}

# Only for the CloudFront certificate.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = {
      project = "portfolio"
    }
  }
}
