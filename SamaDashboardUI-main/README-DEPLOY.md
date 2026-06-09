# Deployment Instructions

This document provides instructions for deploying the frontend to an EC2 instance where the backend is already running.

## Prerequisites

- Amazon EC2 instance running
- Docker and Docker Compose installed on the instance
- Backend already deployed and running on port 3000
- SSH access to the instance

## Deployment Steps

### 1. Copy frontend files to EC2

```bash
# From your local machine, copy frontend code to EC2
# Create frontend directory if it doesn't exist
ssh -i /Users/prakash/rootlogin.pem ec2-user@43.205.145.218 "mkdir -p ~/app/frontend"

# Copy frontend files
scp -i /Users/prakash/rootlogin.pem -r /Volumes/prakashssd/Github/SamaDashboardUI/* ec2-user@43.205.145.218:~/app/frontend/
```

### 2. Create docker-compose.yml for the frontend

SSH into your EC2 instance and create a docker-compose.yml for the frontend:

```bash
ssh -i /Users/prakash/rootlogin.pem ec2-user@43.205.145.218

# Create docker-compose.yml in the frontend directory
cd ~/app/frontend
cat > docker-compose.yml << 'EOL'
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
    restart: unless-stopped
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
EOL
```

### 3. Update nginx.conf to point to the existing backend

```bash
# While still in the ~/app/frontend directory
cat > nginx.conf << 'EOL'
server {
    listen 80;
    
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # Proxy API requests to the backend
    location /api/ {
        proxy_pass http://43.205.145.218:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOL
```

### 4. Build and run the frontend container

```bash
# Start the container
docker-compose up -d --build
```

### 5. Update EC2 Security Group

Ensure your EC2 security group allows:
- Port 80 (HTTP) for frontend
- Port 3000 (API) should already be open for the backend

## Accessing the Application

- Frontend: http://43.205.145.218
- Backend API: http://43.205.145.218:3000

## Updating the Application

To update the frontend:

1. Copy the updated files to EC2
   ```bash
   scp -i /Users/prakash/rootlogin.pem -r /Volumes/prakashssd/Github/SamaDashboardUI/* ec2-user@43.205.145.218:~/app/frontend/
   ```
2. Rebuild and restart the container:
   ```bash
   ssh -i /Users/prakash/rootlogin.pem ec2-user@43.205.145.218 "cd ~/app/frontend && docker-compose down && docker-compose up -d --build"
   ``` 