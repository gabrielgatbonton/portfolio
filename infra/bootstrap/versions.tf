terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # This stack creates the bucket that stores its own state. To build it again
  # from nothing, comment this block out for the first apply. See infra/README.md.
  backend "s3" {
    bucket       = "gabrielgatbonton-portfolio-tfstate"
    key          = "bootstrap/terraform.tfstate"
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
