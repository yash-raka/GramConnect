# ==============================================================================
# FILE: infra/terraform/variables.tf
# PURPOSE: Input variables for Option B (Free-Tier EC2 + k3s + S3 + ECR + VPC).
# ==============================================================================

variable "aws_region" {
  description = "AWS region for deployment (Mumbai ap-south-1)"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project prefix for all AWS resource names"
  type        = string
  default     = "gramconnect"
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
  default     = "prod"
}

variable "vpc_cidr" {
  description = "CIDR block for the GramConnect VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "ec2_instance_type" {
  description = "Free-Tier eligible EC2 instance type in ap-south-1 (t2.micro)"
  type        = string
  default     = "t2.micro"
}
