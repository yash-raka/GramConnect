# ==============================================================================
# FILE: infra/terraform/ecr.tf
# PURPOSE: Provisions AWS Elastic Container Registry (ECR) repositories for
#          the backend and frontend Docker images, plus lifecycle policies that
#          keep only the latest 5 images to minimize storage costs.
# ==============================================================================

resource "aws_ecr_repository" "server_repo" {
  name                 = "${var.project_name}-server"
  image_tag_mutability = "MUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_repository" "client_repo" {
  name                 = "${var.project_name}-client"
  image_tag_mutability = "MUTABLE"
  force_delete         = true

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_lifecycle_policy" "server_cleanup" {
  repository = aws_ecr_repository.server_repo.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep only last 5 images to control ECR storage cost"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 5
      }
      action = { type = "expire" }
    }]
  })
}

resource "aws_ecr_lifecycle_policy" "client_cleanup" {
  repository = aws_ecr_repository.client_repo.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep only last 5 images to control ECR storage cost"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 5
      }
      action = { type = "expire" }
    }]
  })
}
