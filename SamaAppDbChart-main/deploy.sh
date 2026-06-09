#!/bin/bash

# SamaAppDbChart Backend Deployment Script
# EC2 Instance: 65.0.73.207

set -e

echo "🚀 Starting deployment to EC2..."

# Configuration
EC2_HOST="65.0.73.207"
PEM_FILE="/Users/prakash/rootlogin.pem"
PROJECT_DIR="/Volumes/prakashssd/Github/SamaAppDbChart"
REMOTE_DIR="/home/ec2-user/app"

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create .env file with required variables:"
    echo "DB_USER, DB_PASSWORD, DB_NAME, NODE_ENV, JWT_SECRET, PORT"
    exit 1
fi

echo "📁 Creating remote directory..."
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "mkdir -p $REMOTE_DIR"

echo "📤 Copying project files..."
scp -i "$PEM_FILE" -r \
    src index.js package.json package-lock.json \
    docker-compose.yml .env cleanup.js seed.js Dockerfile \
    ec2-user@"$EC2_HOST":"$REMOTE_DIR"/

echo "🐳 Setting up Docker (if needed)..."
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    # Check if docker is installed
    if ! command -v docker &> /dev/null; then
        echo 'Installing Docker...'
        sudo yum update -y
        sudo yum install -y docker
        sudo systemctl start docker
        sudo systemctl enable docker
        sudo usermod -a -G docker ec2-user
    fi
    
    # Check if docker-compose is installed
    if ! command -v docker-compose &> /dev/null; then
        echo 'Installing Docker Compose...'
        sudo curl -L https://github.com/docker/compose/releases/latest/download/docker-compose-\$(uname -s)-\$(uname -m) -o /usr/local/bin/docker-compose
        sudo chmod +x /usr/local/bin/docker-compose
    fi
"

echo "🏗️  Building and starting containers..."
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    cd $REMOTE_DIR
    sudo docker-compose down
    sudo docker-compose build
    sudo docker-compose up -d
"

echo "⏳ Waiting for containers to be ready..."
sleep 15

echo "🌱 Running database seed..."
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    sudo docker exec app-app-1 node seed.js
"

echo "✅ Verifying deployment..."
ssh -i "$PEM_FILE" ec2-user@"$EC2_HOST" "
    echo '=== Running Containers ==='
    sudo docker ps
    echo
    echo '=== Application Logs (last 10 lines) ==='
    sudo docker logs app-app-1 --tail 10
    echo
    echo '=== Database Logs (last 5 lines) ==='
    sudo docker logs app-db-1 --tail 5
"

echo "🎉 Deployment completed!"
echo "🌐 Your backend is available at: http://$EC2_HOST:3000"
echo "🔍 Test with: curl http://$EC2_HOST:3000" 