# ==============================================================================
# FILE: infra/terraform/outputs.tf
# PURPOSE: Exports VPC, S3, ECR, and EC2 host endpoints after `terraform apply`.
# ==============================================================================

output "vpc_id" {
  description = "VPC ID created for GramConnect"
  value       = aws_vpc.main.id
}

output "s3_media_bucket_name" {
  description = "S3 bucket name for citizen voice notes"
  value       = aws_s3_bucket.media_bucket.bucket
}

output "ecr_server_repository_url" {
  description = "ECR URI for backend Docker images"
  value       = aws_ecr_repository.server_repo.repository_url
}

output "ecr_client_repository_url" {
  description = "ECR URI for frontend Docker images"
  value       = aws_ecr_repository.client_repo.repository_url
}

output "ec2_public_ip" {
  description = "Public IP of the Free-Tier EC2 host running Docker & k3s"
  value       = aws_instance.app_host.public_ip
}

output "ec2_instance_id" {
  description = "EC2 Instance ID (also usable via AWS SSM Session Manager)"
  value       = aws_instance.app_host.id
}
