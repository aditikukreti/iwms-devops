
resource "aws_db_parameter_group" "mysql8" {
  name   = "iwms-mysql8-${var.environment}"
  family = "mysql8.0"

  parameter {
    name  = "slow_query_log"
    value = "1"
  }
  parameter {
    name  = "long_query_time"
    value = "2"
  }
  parameter {
    name  = "log_queries_not_using_indexes"
    value = "1"
  }
  parameter {
    name  = "max_connections"
    value = "500"
  }
  parameter {
    name         = "character_set_server"
    value        = "utf8mb4"
    apply_method = "immediate"
  }
}

resource "aws_db_subnet_group" "main" {
  name       = "iwms-db-subnet-${var.environment}"
  subnet_ids = var.subnet_ids
}

resource "aws_db_instance" "mysql" {
  identifier              = var.identifier
  engine                  = "mysql"
  engine_version          = var.engine_version
  instance_class          = var.instance_class
  allocated_storage       = var.allocated_storage
  max_allocated_storage   = var.allocated_storage * 4
  storage_type            = "gp3"
  storage_encrypted       = true
  kms_key_id              = aws_kms_key.rds.arn

  db_name  = var.db_name
  username = var.username
  password = var.password

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = var.security_group_ids
  parameter_group_name   = aws_db_parameter_group.mysql8.name

  multi_az               = var.multi_az
  publicly_accessible    = false
  deletion_protection    = var.environment == "prod"

  backup_retention_period   = var.backup_retention
  backup_window             = "03:00-04:00"
  maintenance_window        = "Mon:04:00-Mon:05:00"
  copy_tags_to_snapshot     = true
  delete_automated_backups  = var.environment != "prod"

  enabled_cloudwatch_logs_exports = ["error", "general", "slowquery"]

  performance_insights_enabled          = var.environment == "prod"
  performance_insights_retention_period = 7

  skip_final_snapshot       = var.environment != "prod"
  final_snapshot_identifier = "iwms-final-${var.environment}-${formatdate("YYYYMMDD", timestamp())}"

  lifecycle {
    ignore_changes = [password]
  }
}

resource "aws_kms_key" "rds" {
  description             = "RDS encryption key for IWMS ${var.environment}"
  deletion_window_in_days = 10
  enable_key_rotation     = true
}

# Read replica for prod reporting queries
resource "aws_db_instance" "read_replica" {
  count = var.environment == "prod" ? 1 : 0

  identifier          = "${var.identifier}-replica"
  replicate_source_db = aws_db_instance.mysql.identifier
  instance_class      = var.instance_class
  publicly_accessible = false
  skip_final_snapshot = true
  apply_immediately   = true
}

output "endpoint" { value = aws_db_instance.mysql.endpoint }
output "port"     { value = aws_db_instance.mysql.port }
output "address"  { value = aws_db_instance.mysql.address }
