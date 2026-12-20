terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

module "dns" {
  source = "../../modules/aws-dns"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment         = var.environment
  domain_name         = var.domain_name
  hosted_zone_comment = var.route53_zone_comment

  # 2026-12-20: 공개 사이트와 Admin을 Railway로 옮겼다. 예전 A Alias(프론트엔드 CloudFront)는 지웠고,
  # Railway 주소로 가는 CNAME과 Railway 도메인 소유 확인 TXT를 둔다. 운영에 먼저 넣은 값과 같다.
  records = {
    portfolio_cname = {
      name    = "portfolio.${var.domain_name}"
      type    = "CNAME"
      ttl     = 300
      records = ["egktbmpu.up.railway.app"]
    }
    admin_cname = {
      name    = "admin.${var.domain_name}"
      type    = "CNAME"
      ttl     = 300
      records = ["gzd19ws4.up.railway.app"]
    }
    portfolio_railway_verify = {
      name    = "_railway-verify.portfolio.${var.domain_name}"
      type    = "TXT"
      ttl     = 300
      records = ["railway-verify=ff0ee94b933d26d6857c71da519dfb39c1681c283da35d239462764c80eb70c1"]
    }
    admin_railway_verify = {
      name    = "_railway-verify.admin.${var.domain_name}"
      type    = "TXT"
      ttl     = 300
      records = ["railway-verify=50068d17fd510183905c80aba6bb34b8776e81733466f58ddaa0d02fa99cb871"]
    }
  }
}

# 위 레코드는 Terraform 밖(AWS API)에서 먼저 만들어졌으므로 state로 가져온다. 한 번 apply한 뒤에는 지워도 된다.
import {
  to = module.dns.aws_route53_record.records["portfolio_cname"]
  id = "Z01437241DGHDFQHEDV82_portfolio.yamang02.com_CNAME"
}

import {
  to = module.dns.aws_route53_record.records["admin_cname"]
  id = "Z01437241DGHDFQHEDV82_admin.yamang02.com_CNAME"
}

import {
  to = module.dns.aws_route53_record.records["portfolio_railway_verify"]
  id = "Z01437241DGHDFQHEDV82__railway-verify.portfolio.yamang02.com_TXT"
}

import {
  to = module.dns.aws_route53_record.records["admin_railway_verify"]
  id = "Z01437241DGHDFQHEDV82__railway-verify.admin.yamang02.com_TXT"
}

# 예전 AI Portfolio 프론트엔드. 2026-12-20부터 portfolio·admin DNS는 Railway를 가리킨다.
# aliases는 되돌릴 길로 잠시 남겨 둔다(정리는 Railway 운영이 안정된 뒤 별도 변경).
module "frontend" {
  source = "../../modules/aws-frontend"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment     = var.environment
  bucket_name     = var.frontend_bucket_name
  certificate_arn = module.dns.wildcard_certificate_arn
  aliases = [
    "admin.${var.domain_name}",
    "portfolio.${var.domain_name}",
  ]

  admin_html_rewrite_hostnames      = ["admin.${var.domain_name}"]
  cloudfront_admin_function_name    = "ai-portfolio-prod-viewer-request-admin-spa"
  origin_id                         = var.cloudfront_origin_id
  price_class                       = var.cloudfront_price_class
  distribution_comment              = var.cloudfront_comment
  origin_access_control_name        = var.cloudfront_oac_name
  extra_edge_no_cache_path_patterns = ["admin.html"]
  default_root_object               = ""
}

# 개인 소개 페이지 (www.yamang02.com, yamang02.com)
module "frontend_profile" {
  source = "../../modules/aws-frontend"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment     = var.environment
  bucket_name     = var.profile_bucket_name
  certificate_arn = module.dns.certificate_arn
  aliases = [
    var.domain_name,
    "www.${var.domain_name}",
  ]

  origin_id             = var.profile_cloudfront_origin_id
  price_class           = var.cloudfront_price_class
  distribution_comment  = "Profile production - www.${var.domain_name}"
  distribution_name_tag = "ai-portfolio-profile-prod"

  create_origin_access_control      = false
  existing_origin_access_control_id = var.cloudfront_oac_name

  default_root_object              = "index.html"
  enable_index_html_cache_behavior = false

  # 리틱체 원본 OTF(라이선스상 저장소에 없음). portfolio.yamang02.com(Railway Public Web)이 rewrite로 불러 쓴다.
  # 2026-12-20 콘솔 밖(AWS API)으로 먼저 만든 동작과 같게 맞춘 것이다.
  extra_cache_behaviors = [
    {
      path_pattern               = "fonts/reatic/*"
      cache_policy_id            = "658327ea-f89d-4fab-a63d-7e88639e58f6" # Managed-CachingOptimized
      response_headers_policy_id = "60669652-455b-4ae9-85a4-c4c02393f86c" # Managed-SimpleCORS
    },
  ]
  directory_index_routes = {
    (var.domain_name)          = ["/en"]
    ("www.${var.domain_name}") = ["/en"]
  }
}

module "iam" {
  source = "../../modules/aws-iam"

  environment              = var.environment
  s3_bucket_arn            = module.frontend.bucket_arn
  extra_bucket_arns        = var.extra_iam_bucket_arns
  cloudfront_arn           = module.frontend.cloudfront_arn
  s3_policy_name           = var.s3_policy_name
  cloudfront_policy_name   = var.cloudfront_policy_name
  github_actions_user_name = var.github_actions_user_name
}

module "backend" {
  source = "../../modules/gcp-backend"

  project_id            = var.gcp_project_id
  region                = var.gcp_region
  service_name          = "ai-portfolio"
  service_account_email = var.cloud_run_service_account_email
  container_image       = var.cloud_run_container_image
}

module "registry" {
  source = "../../modules/gcp-registry"

  project_id    = var.gcp_project_id
  location      = "us"
  repository_id = "gcr.io"
  description   = "AI_portfolio"
}

module "gcp_iam" {
  source = "../../modules/gcp-iam"

  project_id   = var.gcp_project_id
  account_id   = "github-actions"
  display_name = "github-actions"
}

# GitHub Actions가 Cloud Run에 런타임 전용 SA를 지정해 배포하려면 해당 SA에 대해 actAs 권한 필요
resource "google_service_account_iam_member" "github_actions_act_as_cloud_run_runtime" {
  service_account_id = "projects/${var.gcp_project_id}/serviceAccounts/${var.cloud_run_service_account_email}"
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${var.github_actions_deployer_service_account_email}"
}

module "postgres" {
  source = "../../modules/gcp-cloud-sql-postgres"

  project_id        = var.gcp_project_id
  region            = var.gcp_region
  environment_label = var.environment
  instance_name     = "ai-portfolio-pg-production"

  # Cloud SQL Postgres: db-f1-micro (스테이징과 동일). 부하 증가 시 db-g1-small·REGIONAL 등으로 업스케일.
  create_database = false

  tier              = "db-f1-micro"
  disk_size_gb      = 10
  availability_type = "ZONAL"

  deletion_protection = true

  backup_enabled                 = true
  point_in_time_recovery_enabled = false
  retained_backups               = 7

  query_insights_enabled = false

  cloudsql_client_service_account_email = var.cloud_run_service_account_email
  cloudsql_admin_member                 = var.gcp_cloudsql_admin_member
}
