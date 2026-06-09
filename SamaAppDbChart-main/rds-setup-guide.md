# AWS RDS PostgreSQL Setup Guide

## Step 1: Create RDS Instance via AWS Console

1. **Go to AWS RDS Console**
   - Navigate to https://console.aws.amazon.com/rds/
   - Click "Create database"

2. **Database Creation Method**
   - Choose "Standard create"

3. **Engine Options**
   - Engine type: **PostgreSQL**
   - Version: **PostgreSQL 15.4** (or latest)

4. **Templates**
   - Choose **Free tier** (for development) or **Production** (for production)

5. **Settings**
   - DB instance identifier: `sama-postgres-db`
   - Master username: `postgres`
   - Master password: `[Choose a strong password]`
   - Confirm password: `[Same password]`

6. **Instance Configuration**
   - DB instance class: `db.t3.micro` (free tier) or `db.t3.small` (production)

7. **Storage**
   - Storage type: **General Purpose SSD (gp2)**
   - Allocated storage: **20 GB** (minimum)
   - Enable storage autoscaling: ✅

8. **Connectivity**
   - Virtual Private Cloud (VPC): Default VPC
   - Subnet group: default
   - Public access: **Yes** (so EC2 can connect)
   - VPC security group: Create new or use existing
   - Availability Zone: No preference
   - Database port: **5432**

9. **Database Authentication**
   - Database authentication options: **Password authentication**

10. **Additional Configuration**
    - Initial database name: `unity_analytics`
    - DB parameter group: default
    - Backup retention: 7 days
    - Monitoring: Enable enhanced monitoring

## Step 2: Configure Security Group

1. **Find your RDS Security Group**
   - Go to EC2 → Security Groups
   - Find the security group for your RDS instance

2. **Add Inbound Rule**
   - Type: PostgreSQL
   - Protocol: TCP
   - Port: 5432
   - Source: Your EC2 security group OR 0.0.0.0/0 (less secure but simpler)

## Step 3: Get Connection Details

After RDS is created, note down:
- **Endpoint**: `sama-postgres-db.xxxxxxxxx.region.rds.amazonaws.com`
- **Port**: `5432`
- **Username**: `postgres`
- **Password**: `[Your chosen password]`
- **Database Name**: `unity_analytics`

## Step 4: Update Environment Variables

Use these values in your .env file:
```
DB_HOST=sama-postgres-db.xxxxxxxxx.region.rds.amazonaws.com
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=[Your RDS password]
DB_NAME=unity_analytics
```

## Quick CLI Setup (Alternative)

```bash
# Create RDS instance via CLI
aws rds create-db-instance \
  --db-instance-identifier sama-postgres-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username postgres \
  --master-user-password [YOUR_PASSWORD] \
  --allocated-storage 20 \
  --db-name unity_analytics \
  --publicly-accessible \
  --no-multi-az \
  --storage-type gp2 \
  --engine-version 15.4
```

## Cost Estimation
- **Free Tier**: $0/month (750 hours of db.t3.micro)
- **Production**: ~$15-25/month for db.t3.small with 20GB storage 