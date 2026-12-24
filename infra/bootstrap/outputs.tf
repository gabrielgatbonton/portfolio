output "state_bucket" {
  description = "Bucket that holds Terraform state for every stack."
  value       = aws_s3_bucket.state.bucket
}
