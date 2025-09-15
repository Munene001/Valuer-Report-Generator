#!/bin/bash

echo "Starting deployment process..."

# Navigate to project root
cd ~/Capacitorapp

# Pull latest changes from dev branch
echo "Pulling latest code from GitHub..."
git pull origin dev

# Install dependencies
echo "Installing dependencies..."
npm install

# Build the application
echo "Building application..."
npm run build

# Restart the application with PM2
echo "Restarting application..."
pm2 restart Capacitorapp

echo "✅ Deployment completed successfully!"
