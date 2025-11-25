#!/bin/bash

# AWS EKS Setup Script for Lab 2 Demo
# Run this 2 hours before your demo tomorrow

set -e

echo "========================================="
echo "AWS EKS Setup for Lab 2 Demo"
echo "========================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."
echo ""

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not installed"
    echo "Install: brew install awscli"
    exit 1
fi
echo "✅ AWS CLI installed"

# Check eksctl
if ! command -v eksctl &> /dev/null; then
    echo "❌ eksctl not installed"
    echo "Install: brew install eksctl"
    exit 1
fi
echo "✅ eksctl installed"

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured"
    echo "Run: aws configure"
    exit 1
fi
echo "✅ AWS credentials configured"

AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "   Account ID: $AWS_ACCOUNT_ID"
echo ""

# Configuration
CLUSTER_NAME="airbnb-lab2"
REGION="us-east-1"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

echo "Configuration:"
echo "  Cluster Name: $CLUSTER_NAME"
echo "  Region: $REGION"
echo "  ECR Registry: $ECR_REGISTRY"
echo ""

read -p "Continue with EKS setup? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled"
    exit 1
fi

# Step 1: Create ECR Repositories
echo ""
echo "========================================="
echo "Step 1: Creating ECR Repositories"
echo "========================================="
echo ""

repositories=(
    "lab2-auth"
    "lab2-property"
    "lab2-booking"
    "lab2-owner"
    "lab2-agent"
    "lab2-gateway"
    "lab2-frontend"
)

for repo in "${repositories[@]}"; do
    echo "Creating repository: $repo"
    aws ecr create-repository --repository-name $repo --region $REGION 2>/dev/null || echo "  Repository already exists"
done

echo "✅ ECR repositories created"
echo ""

# Step 2: Login to ECR
echo "========================================="
echo "Step 2: Logging into ECR"
echo "========================================="
echo ""

aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ECR_REGISTRY
echo "✅ Logged into ECR"
echo ""

# Step 3: Tag and Push Images
echo "========================================="
echo "Step 3: Tagging and Pushing Images"
echo "========================================="
echo ""
echo "This will take 10-15 minutes..."
echo ""

# Tag images
echo "Tagging images..."
docker tag lab2-auth:latest ${ECR_REGISTRY}/lab2-auth:latest
docker tag lab2-property:latest ${ECR_REGISTRY}/lab2-property:latest
docker tag lab2-booking:latest ${ECR_REGISTRY}/lab2-booking:latest
docker tag lab2-owner:latest ${ECR_REGISTRY}/lab2-owner:latest
docker tag lab2-agent:latest ${ECR_REGISTRY}/lab2-agent:latest
docker tag lab2-gateway:latest ${ECR_REGISTRY}/lab2-gateway:latest
docker tag lab1-client:latest ${ECR_REGISTRY}/lab2-frontend:latest

# Push images
echo "Pushing images to ECR..."
docker push ${ECR_REGISTRY}/lab2-auth:latest &
docker push ${ECR_REGISTRY}/lab2-property:latest &
docker push ${ECR_REGISTRY}/lab2-booking:latest &
docker push ${ECR_REGISTRY}/lab2-owner:latest &
docker push ${ECR_REGISTRY}/lab2-agent:latest &
docker push ${ECR_REGISTRY}/lab2-gateway:latest &
docker push ${ECR_REGISTRY}/lab2-frontend:latest &

# Wait for all pushes to complete
wait

echo "✅ All images pushed to ECR"
echo ""

# Step 4: Create EKS Cluster
echo "========================================="
echo "Step 4: Creating EKS Cluster"
echo "========================================="
echo ""
echo "⏳ This will take 15-20 minutes..."
echo "   Estimated cost: ~$0.75 for 5 hours"
echo ""

eksctl create cluster \
  --name $CLUSTER_NAME \
  --region $REGION \
  --nodegroup-name standard-workers \
  --node-type t3.small \
  --nodes 2 \
  --nodes-min 2 \
  --nodes-max 2 \
  --managed

echo "✅ EKS cluster created"
echo ""

# Step 5: Update kubeconfig
echo "========================================="
echo "Step 5: Updating kubeconfig"
echo "========================================="
echo ""

aws eks update-kubeconfig --name $CLUSTER_NAME --region $REGION

echo "✅ kubeconfig updated"
echo ""

# Step 6: Verify cluster
echo "========================================="
echo "Step 6: Verifying Cluster"
echo "========================================="
echo ""

kubectl get nodes
echo ""

# Step 7: Update K8s manifests with ECR images
echo "========================================="
echo "Step 7: Updating K8s Manifests"
echo "========================================="
echo ""

# Create temporary directory for updated manifests
mkdir -p k8s-eks

# Copy and update manifests
for file in k8s/*.yaml; do
    filename=$(basename $file)
    sed "s|lab2-auth:latest|${ECR_REGISTRY}/lab2-auth:latest|g" $file | \
    sed "s|lab2-property:latest|${ECR_REGISTRY}/lab2-property:latest|g" | \
    sed "s|lab2-booking:latest|${ECR_REGISTRY}/lab2-booking:latest|g" | \
    sed "s|lab2-owner:latest|${ECR_REGISTRY}/lab2-owner:latest|g" | \
    sed "s|lab2-agent:latest|${ECR_REGISTRY}/lab2-agent:latest|g" | \
    sed "s|lab2-gateway:latest|${ECR_REGISTRY}/lab2-gateway:latest|g" | \
    sed "s|lab1-client:latest|${ECR_REGISTRY}/lab2-frontend:latest|g" \
    > k8s-eks/$filename
done

echo "✅ Manifests updated with ECR image URLs"
echo ""

# Step 8: Deploy to EKS
echo "========================================="
echo "Step 8: Deploying to EKS"
echo "========================================="
echo ""

kubectl apply -f k8s-eks/namespace.yaml
kubectl apply -f k8s-eks/secrets.yaml
kubectl apply -f k8s-eks/configmap.yaml
kubectl apply -f k8s-eks/mongodb-deployment.yaml
sleep 5
kubectl apply -f k8s-eks/zookeeper-deployment.yaml
sleep 5
kubectl apply -f k8s-eks/kafka-deployment.yaml
sleep 5
kubectl apply -f k8s-eks/microservices.yaml
kubectl apply -f k8s-eks/agent-service.yaml

echo ""
echo "✅ Deployed to EKS"
echo ""

# Step 9: Wait for pods
echo "========================================="
echo "Step 9: Waiting for Pods to be Ready"
echo "========================================="
echo ""
echo "Waiting for pods to start (this may take 2-3 minutes)..."
echo ""

kubectl wait --for=condition=ready pod -l app=mongodb -n lab1-airbnb --timeout=180s 2>/dev/null || true
kubectl wait --for=condition=ready pod -l app=auth -n lab1-airbnb --timeout=180s 2>/dev/null || true

echo ""
echo "Current pod status:"
kubectl get pods -n lab1-airbnb
echo ""

# Step 10: Summary
echo "========================================="
echo "✅ EKS Setup Complete!"
echo "========================================="
echo ""
echo "Cluster Information:"
echo "  Name: $CLUSTER_NAME"
echo "  Region: $REGION"
echo "  Nodes: 2x t3.small"
echo ""
echo "Next Steps:"
echo "  1. Take screenshots:"
echo "     kubectl get pods -n lab1-airbnb"
echo "     kubectl get svc -n lab1-airbnb"
echo "     kubectl get nodes"
echo ""
echo "  2. Open AWS Console and screenshot EKS cluster"
echo ""
echo "  3. After demo, DELETE cluster immediately:"
echo "     ./cleanup_eks.sh"
echo ""
echo "Estimated cost: ~$0.15/hour = ~$0.75 for 5 hours"
echo ""
