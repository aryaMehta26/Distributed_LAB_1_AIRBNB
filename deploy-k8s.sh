#!/bin/bash

echo "🚀 Deploying to Kubernetes..."

# Create namespace
kubectl apply -f k8s/namespace.yaml

# Deploy secrets and config
# First time: cp k8s/secrets.example.yaml k8s/secrets.yaml and fill in real values
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/configmap.yaml

# Deploy Zookeeper
echo "Deploying Zookeeper..."
kubectl apply -f k8s/zookeeper-deployment.yaml

# Wait for Zookeeper to be ready
echo "Waiting for Zookeeper to be ready..."
kubectl wait --for=condition=ready pod -l app=zookeeper -n lab1-airbnb --timeout=120s

# Deploy Kafka
echo "Deploying Kafka..."
kubectl apply -f k8s/kafka-deployment.yaml

# Wait for Kafka to be ready
echo "Waiting for Kafka to be ready..."
kubectl wait --for=condition=ready pod -l app=kafka -n lab1-airbnb --timeout=120s

# Create Kafka topics
echo "Creating Kafka topics..."
kubectl apply -f k8s/kafka-topics-job.yaml
sleep 10  # Give job time to complete

# Deploy MongoDB init script
echo "Deploying MongoDB initialization script..."
kubectl apply -f k8s/mongodb-init-configmap.yaml

# Deploy MongoDB
echo "Deploying MongoDB..."
kubectl apply -f k8s/mongodb-deployment.yaml

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
kubectl wait --for=condition=ready pod -l app=mongodb -n lab1-airbnb --timeout=120s

# Deploy application microservices + gateway
echo "Deploying application services..."
kubectl apply -f k8s/microservices.yaml

# Deploy AI agent
kubectl apply -f k8s/agent-service.yaml

# Deploy frontend
kubectl apply -f k8s/frontend-deployment.yaml

echo "✅ Deployment complete!"
echo ""
echo "Check status:"
echo "  kubectl get pods -n lab1-airbnb"
echo "  kubectl get services -n lab1-airbnb"

