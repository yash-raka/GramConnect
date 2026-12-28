# ==============================================================================
# FILE: infra/terraform/provider.tf
# PURPOSE: Configures Terraform version, AWS Provider (ap-south-1 Mumbai),
#          and default resource tags across the entire GramConnect stack.
# ==============================================================================

terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Optional S3 Remote State Backend (uncomment when using team CI/CD state)
  # backend "s3" {
  #   bucket = "gramconnect-terraform-state"
  #   key    = "prod/terraform.tfstate"
  #   region = "ap-south-1"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}
