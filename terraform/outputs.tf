
output "vpc_id" {
  description = "VPC ID — used by Ansible and Helm"
  value       = module.vpc.vpc_id
}

output "eks_cluster_name" {
  description = "EKS cluster name for kubectl config"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "EKS API server endpoint"
  value       = module.eks.cluster_endpoint
  sensitive   = true
}

output "eks_cluster_ca" {
  description = "Base64-encoded cluster CA certificate"
  value       = module.eks.cluster_ca
  sensitive   = true
}

output "ecr_backend_url" {
  description = "ECR URL for the backend image"
  value       = module.ecr.repository_urls["iwms-backend"]
}

output "ecr_frontend_url" {
  description = "ECR URL for the frontend image"
  value       = module.ecr.repository_urls["iwms-frontend"]
}

output "rds_endpoint" {
  description = "RDS connection endpoint (host:port)"
  value       = module.rds.endpoint
  sensitive   = true
}

output "rds_port" {
  value = module.rds.port
}

output "aws_region" {
  value = var.aws_region
}

output "environment" {
  value = var.environment
}
