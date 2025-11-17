#!/bin/bash

echo "🚀 Deploying to Kubernetes..."

# Create namespace
kubectl apply -f k8s/namespace.yaml

# Deploy secrets and config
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

# Deploy MySQL
kubectl apply -f k8s/mysql-deployment.yaml

# Wait for MySQL to be ready
echo "Waiting for MySQL to be ready..."
kubectl wait --for=condition=ready pod -l app=mysql -n lab1-airbnb --timeout=120s

# Deploy backend
kubectl apply -f k8s/backend-deployment.yaml

# Deploy agent
kubectl apply -f k8s/agent-deployment.yaml

# Deploy frontend
kubectl apply -f k8s/frontend-deployment.yaml

echo "✅ Deployment complete!"
echo ""
echo "Check status:"
echo "  kubectl get pods -n lab1-airbnb"
echo "  kubectl get services -n lab1-airbnb"

