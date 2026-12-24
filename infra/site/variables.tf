# GitHub puts these IDs in the OIDC subject of repositories created after
# 15 July 2026, so a recreated account or repo with the same name can't assume
# the deploy role. Both are public: see infra/README.md for how to look them up.

variable "github_owner_id" {
  description = "Numeric GitHub ID of the gabrielgatbonton account."
  type        = string
  default     = "115710319"

  validation {
    condition     = can(regex("^[0-9]+$", var.github_owner_id))
    error_message = "Must be the numeric account ID, not the username."
  }
}

variable "contact_recipient" {
  description = "Where contact form messages go. Already public on the site's contact page."
  type        = string
  default     = "ggatbonton.cs@gmail.com"
}

variable "github_repo_id" {
  description = "Numeric GitHub ID of the portfolio repository."
  type        = string
  default     = "1509412266"

  validation {
    condition     = can(regex("^[0-9]+$", var.github_repo_id))
    error_message = "Must be the numeric repository ID, not its name."
  }
}
