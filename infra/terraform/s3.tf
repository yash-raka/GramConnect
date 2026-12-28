# ==============================================================================
# FILE: infra/terraform/s3.tf
# PURPOSE: Provisions a globally-unique AWS S3 bucket for citizen voice notes
#          with CORS rules and public-read GetObject for browser audio playback.
# ==============================================================================

data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "media_bucket" {
  bucket        = "${var.project_name}-media-${data.aws_caller_identity.current.account_id}-${var.environment}"
  force_destroy = true # Allows clean teardown with `terraform destroy`
}

resource "aws_s3_bucket_cors_configuration" "media_cors" {
  bucket = aws_s3_bucket.media_bucket.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST"]
    allowed_origins = ["*"]
    max_age_seconds = 3000
  }
}

resource "aws_s3_bucket_public_access_block" "media_access" {
  bucket                  = aws_s3_bucket.media_bucket.id
  block_public_acls       = true
  block_public_policy     = false
  ignore_public_acls      = true
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "public_read_voice_notes" {
  bucket     = aws_s3_bucket.media_bucket.id
  depends_on = [aws_s3_bucket_public_access_block.media_access]

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "PublicReadVoiceNotes"
      Effect    = "Allow"
      Principal = "*"
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.media_bucket.arn}/voice-notes/*"
    }]
  })
}
