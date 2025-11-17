#!/bin/bash

echo "🐳 Building Docker images..."

echo "Building backend..."
cd server && docker build -t lab1-airbnb-backend:latest . && cd ..

echo "Building frontend..."
cd client && docker build -t lab1-airbnb-frontend:latest . && cd ..

echo "Building agent..."
cd agent && docker build -t lab1-airbnb-agent:latest . && cd ..

echo "✅ All images built successfully!"
echo ""
echo "To test locally with Docker Compose:"
echo "  docker-compose up"

