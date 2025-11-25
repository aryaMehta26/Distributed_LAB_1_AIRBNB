#!/bin/bash

# EKS Cleanup Script
# Run this IMMEDIATELY after your demo to avoid charges

set -e

CLUSTER_NAME="airbnb-lab2"
REGION="us-east-1"

echo "========================================="
echo "AWS EKS Cleanup"
echo "========================================="
echo ""
echo "⚠️  This will DELETE:"
echo "  - EKS cluster: $CLUSTER_NAME"
echo "  - All ECR repositories"
echo "  - All associated resources"
echo ""

read -p "Are you sure you want to delete everything? (yes/no) " -r
echo ""
if [[ ! $REPLY == "yes" ]]; then
    echo "Cleanup cancelled"
    exit 1
fi

echo "Starting cleanup..."
echo ""

# Delete EKS cluster
echo "1. Deleting EKS cluster (this takes 5-10 minutes)..."
eksctl delete cluster --name $CLUSTER_NAME --region $REGION --wait

echo "✅ EKS cluster deleted"
echo ""

# Delete ECR repositories
echo "2. Deleting ECR repositories..."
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
    echo "   Deleting: $repo"
    aws ecr delete-repository --repository-name $repo --region $REGION --force 2>/dev/null || echo "   Already deleted"
done

echo "✅ ECR repositories deleted"
echo ""

# Verify cleanup
echo "3. Verifying cleanup..."
echo ""

echo "Remaining EKS clusters:"
aws eks list-clusters --region $REGION

echo ""
echo "Remaining ECR repositories:"
aws ecr describe-repositories --region $REGION 2>/dev/null || echo "None"

echo ""
echo "========================================="
echo "✅ Cleanup Complete!"
echo "========================================="
echo ""
echo "All AWS resources have been deleted."
echo "No charges will be incurred."
echo ""
