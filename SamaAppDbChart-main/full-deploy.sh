#!/bin/bash

# SamaApp Full Stack Deployment Script
# EC2 Instance: 65.0.73.207

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
EC2_HOST="65.0.73.207"
PEM_FILE="/Users/prakash/rootlogin.pem"
PROJECT_DIR="/Volumes/prakashssd/Github/SamaAppDbChart"
REMOTE_DIR="/home/ec2-user/app"
FRONTEND_DIR="/home/ec2-user/frontend"

echo -e "${BLUE}🚀 SamaApp Full Stack Deployment Started${NC}"
echo "=================================================="

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if .env file exists
if [ ! -f ".env" ]; then
    print_error "Environment file not found!"
    echo "Please create .env file with the following variables:"
    echo "- DB_HOST (Your RDS endpoint)"
    echo "- DB_PORT (5432)"
    echo "- DB_USER (postgres)"
    echo "- DB_PASSWORD (Your RDS password)"
    echo "- DB_NAME (unity_analytics)"
    echo "- JWT_SECRET (A secure random string)"
    echo "- NODE_ENV (production)"
    echo ""
    echo "You can copy .env.sample to .env and modify it:"
    echo "cp .env.sample .env"
    exit 1
fi

print_status "Environment file found"

# Verify SSH connectivity
echo -e "${BLUE}🔐 Testing SSH connectivity...${NC}"
if ssh -i "$PEM_FILE" -o ConnectTimeout=10 ec2-user@"$EC2_HOST" "echo 'SSH OK'" > /dev/null 2>&1; then
    print_status "SSH connection successful"
else
    print_error "SSH connection failed. Please check:"
    echo "  - EC2 instance is running"
    echo "  - Security group allows SSH (port 22)"
    echo "  - Private key permissions: chmod 400 $PEM_FILE"
    exit 1
fi

# Create directories on EC2
echo -e "${BLUE}📁 Setting up directories...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "mkdir -p $REMOTE_DIR $FRONTEND_DIR/build /home/ec2-user/logs"
print_status "Directories created"

# Copy backend files
echo -e "${BLUE}📤 Copying backend files...${NC}"
scp -i "$PEM_FILE" -r \
    src index.js package.json package-lock.json \
    docker-compose.yml .env cleanup.js seed.js Dockerfile \
    ec2-user@"$EC2_HOST":"$REMOTE_DIR"/
print_status "Backend files copied"

# Install Docker and Docker Compose if needed
echo -e "${BLUE}🐳 Setting up Docker...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    # Check if docker is installed
    if ! command -v docker &> /dev/null; then
        echo 'Installing Docker...'
        sudo yum update -y
        sudo yum install -y docker
        sudo systemctl start docker
        sudo systemctl enable docker
        sudo usermod -a -G docker ec2-user
        echo 'Docker installed successfully'
    else
        echo 'Docker already installed'
        sudo systemctl start docker
    fi
    
    # Check if docker-compose is installed  
    if ! command -v docker-compose &> /dev/null; then
        echo 'Installing Docker Compose...'
        sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-\$(uname -s)-\$(uname -m) -o /usr/local/bin/docker-compose
        sudo chmod +x /usr/local/bin/docker-compose
        sudo ln -sf /usr/local/bin/docker-compose /usr/bin/docker-compose
        echo 'Docker Compose installed successfully'
    else
        echo 'Docker Compose already installed'
    fi
    
    # Verify installations
    docker --version
    docker-compose --version
"
print_status "Docker setup completed"

# Check RDS connectivity
echo -e "${BLUE}🗄️  Testing database connectivity...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    cd $REMOTE_DIR
    # Test DB connection using a simple node script
    cat > test-db.js << 'EOF'
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

pool.connect()
  .then(() => {
    console.log('✅ Database connection successful');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
EOF
    
    # Install pg package temporarily for connection test
    if [ ! -d node_modules ]; then
        npm install --production
    fi
    
    timeout 30 node test-db.js
    rm test-db.js
"

if [ $? -eq 0 ]; then
    print_status "Database connectivity verified"
else
    print_warning "Database connection test failed"
    echo "This might be normal if RDS is still being created or configured."
    echo "The deployment will continue, but please verify RDS setup manually."
fi

# Build and start containers
echo -e "${BLUE}🏗️  Building and starting containers...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    cd $REMOTE_DIR
    sudo docker-compose down --remove-orphans
    sudo docker-compose build --no-cache
    sudo docker-compose up -d
"
print_status "Containers started"

# Wait for application to be ready
echo -e "${BLUE}⏳ Waiting for application to be ready...${NC}"
sleep 20

# Check if containers are running
echo -e "${BLUE}🔍 Checking container status...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    echo '=== Container Status ==='
    sudo docker-compose -f $REMOTE_DIR/docker-compose.yml ps
    echo
    echo '=== Application Logs (last 15 lines) ==='
    sudo docker logs \$(sudo docker-compose -f $REMOTE_DIR/docker-compose.yml ps -q app) --tail 15
"

# Test application health
echo -e "${BLUE}🏥 Testing application health...${NC}"
if ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "curl -f http://localhost:3000/health" > /dev/null 2>&1; then
    print_status "Application health check passed"
else
    print_warning "Application health check failed - app might still be starting"
fi

# Run database seed (only if DB connection works)
echo -e "${BLUE}🌱 Setting up database...${NC}"
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    cd $REMOTE_DIR
    echo 'Running database seed...'
    if sudo docker exec \$(sudo docker-compose ps -q app) node seed.js; then
        echo '✅ Database seeded successfully'
    else
        echo '⚠️  Database seeding failed - you may need to run this manually after RDS is ready'
        echo 'Command: sudo docker exec \$(sudo docker-compose ps -q app) node seed.js'
    fi
"

# Final status check
echo -e "${BLUE}✅ Deployment Summary${NC}"
echo "=================================================="
print_status "Backend deployed at: http://$EC2_HOST:3000"
print_status "Health endpoint: http://$EC2_HOST:3000/health"
print_status "API base URL: http://$EC2_HOST/api/"

echo -e "${BLUE}🧪 Testing endpoints...${NC}"
if curl -f "http://$EC2_HOST" > /dev/null 2>&1; then
    print_status "Main endpoint accessible via nginx"
else
    print_warning "Main endpoint not accessible - check nginx configuration"
fi

echo ""
echo -e "${GREEN}🎉 Deployment completed!${NC}"
echo ""
echo "Next steps:"
echo "1. Verify RDS instance is running and accessible"
echo "2. Test API endpoints: http://$EC2_HOST/api/"
echo "3. Deploy frontend to: $FRONTEND_DIR/build"
echo "4. Set up SSL certificate (Let's Encrypt recommended)"
echo ""
echo "Useful commands:"
echo "- View logs: ssh -i $PEM_FILE ec2-user@$EC2_HOST 'sudo docker logs \$(sudo docker-compose -f $REMOTE_DIR/docker-compose.yml ps -q app)'"
echo "- Restart app: ssh -i $PEM_FILE ec2-user@$EC2_HOST 'cd $REMOTE_DIR && sudo docker-compose restart'"
echo "- Run seed: ssh -i $PEM_FILE ec2-user@$EC2_HOST 'sudo docker exec \$(sudo docker-compose -f $REMOTE_DIR/docker-compose.yml ps -q app) node seed.js'" 