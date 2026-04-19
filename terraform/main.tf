
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "IWMS"
      Environment = var.environment
      ManagedBy   = "Terraform"
      Owner       = "platform-team"
      CostCenter  = "engineering"
    }
  }
}

# ─── S3 State Bucket & DynamoDB Lock Table ────────────────────────────
# These are bootstrapped once before Terraform is used
resource "aws_s3_bucket" "terraform_state" {
  bucket = "iwms-terraform-state-${var.environment}"
  lifecycle { prevent_destroy = true }
}

resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.terraform_state.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.terraform_state.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "aws:kms"
    }
  }
}

resource "aws_dynamodb_table" "terraform_locks" {
  name         = "iwms-terraform-locks"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"
  attribute {
    name = "LockID"
    type = "S"
  }
}

# ─── VPC ──────────────────────────────────────────────────────────────
module "vpc" {
  source = "./modules/vpc"

  project          = "iwms"
  environment      = var.environment
  aws_region       = var.aws_region
  vpc_cidr         = var.vpc_cidr
  azs              = var.availability_zones
  private_subnets  = var.private_subnet_cidrs
  public_subnets   = var.public_subnet_cidrs
  cluster_name     = local.cluster_name
}

# ─── Security Groups ──────────────────────────────────────────────────
module "security_groups" {
  source = "./modules/security-groups"

  project     = "iwms"
  environment = var.environment
  vpc_id      = module.vpc.vpc_id
  vpc_cidr    = var.vpc_cidr
}

# ─── IAM Roles & IRSA ─────────────────────────────────────────────────
module "iam" {
  source = "./modules/iam"

  project          = "iwms"
  environment      = var.environment
  cluster_name     = local.cluster_name
  oidc_issuer_url  = module.eks.oidc_issuer_url
}

# ─── EKS Cluster ──────────────────────────────────────────────────────
module "eks" {
  source = "./modules/eks"

  cluster_name        = local.cluster_name
  cluster_version     = var.cluster_version
  vpc_id              = module.vpc.vpc_id
  private_subnet_ids  = module.vpc.private_subnet_ids
  node_sg_id          = module.security_groups.eks_node_sg_id
  cluster_role_arn    = module.iam.eks_cluster_role_arn
  node_role_arn       = module.iam.eks_node_role_arn

  node_groups = {
    app = {
      instance_types = var.node_instance_types
      capacity_type  = "ON_DEMAND"
      min_size       = var.node_min
      max_size       = var.node_max
      desired_size   = var.node_desired
      disk_size      = 50
      labels = {
        role = "application"
      }
    }
    monitoring = {
      instance_types = ["t3.small"]
      capacity_type  = "SPOT"
      min_size       = 1
      max_size       = 3
      desired_size   = 1
      labels = {
        role = "monitoring"
      }
      taints = [{
        key    = "dedicated"
        value  = "monitoring"
        effect = "NO_SCHEDULE"
      }]
    }
  }
}

# ─── ECR Repositories ─────────────────────────────────────────────────
module "ecr" {
  source = "./modules/ecr"

  repositories = ["iwms-backend", "iwms-frontend"]
  environment  = var.environment
}

# ─── RDS MySQL ────────────────────────────────────────────────────────
module "rds" {
  source = "./modules/rds"

  identifier          = "iwms-mysql-${var.environment}"
  engine_version      = "8.0.35"
  instance_class      = var.db_instance_class
  allocated_storage   = var.db_storage_gb
  db_name             = "iwms_db"
  username            = "iwms_admin"
  password            = var.db_password
  subnet_ids          = module.vpc.private_subnet_ids
  security_group_ids  = [module.security_groups.rds_sg_id]
  multi_az            = var.environment == "prod"
  backup_retention    = var.environment == "prod" ? 14 : 3
  environment         = var.environment
}

# ─── WAF for ALB ──────────────────────────────────────────────────────
module "waf" {
  source = "./modules/waf"
  count  = var.environment == "prod" ? 1 : 0

  name        = "iwms-waf-${var.environment}"
  environment = var.environment
}

# ─── Locals ───────────────────────────────────────────────────────────
locals {
  cluster_name = "iwms-cluster-${var.environment}"
}
