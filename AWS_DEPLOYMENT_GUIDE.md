# ☁️ AWS Deployment Guide (Lab 2)

This guide covers the steps for **Arya** to deploy the Airbnb Microservices to AWS, fulfilling the "AWS Deployment" requirement.

## Prerequisites
- AWS CLI installed and configured (`aws configure`).
- `kubectl` installed.
- `eksctl` installed (recommended for creating clusters).

## Phase 1: Push Images to AWS ECR

Elastic Container Registry (ECR) is where we store our Docker images so Kubernetes can pull them.

### 1. Create Repositories
Run these commands in your terminal:
```bash
aws ecr create-repository --repository-name lab2-auth
aws ecr create-repository --repository-name lab2-property
aws ecr create-repository --repository-name lab2-booking
aws ecr create-repository --repository-name lab2-owner
aws ecr create-repository --repository-name lab2-agent
aws ecr create-repository --repository-name lab2-gateway
```

### 2. Login to ECR
Replace `your-region` (e.g., `us-east-1`) and `your-account-id`.
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <your-account-id>.dkr.ecr.us-east-1.amazonaws.com
```

### 3. Tag and Push Images
You need to tag your local images with the ECR URL.
```bash
# Set your ECR URI variable
export ECR_URI=<your-account-id>.dkr.ecr.us-east-1.amazonaws.com

# Tag
docker tag lab2-auth:latest $ECR_URI/lab2-auth:latest
docker tag lab2-property:latest $ECR_URI/lab2-property:latest
docker tag lab2-booking:latest $ECR_URI/lab2-booking:latest
docker tag lab2-owner:latest $ECR_URI/lab2-owner:latest
docker tag lab2-agent:latest $ECR_URI/lab2-agent:latest
docker tag lab2-gateway:latest $ECR_URI/lab2-gateway:latest

# Push
docker push $ECR_URI/lab2-auth:latest
docker push $ECR_URI/lab2-property:latest
docker push $ECR_URI/lab2-booking:latest
docker push $ECR_URI/lab2-owner:latest
docker push $ECR_URI/lab2-agent:latest
docker push $ECR_URI/lab2-gateway:latest
```

## Phase 2: Deploy to EKS (Kubernetes)

### 1. Create Cluster
```bash
eksctl create cluster --name airbnb-cluster --region us-east-1 --nodegroup-name standard-workers --node-type t3.medium --nodes 2
```
*This will take ~15-20 minutes.*

### 2. Update Manifests
You need to update your `k8s/microservices.yaml` to use the ECR image URLs instead of local tags.
**Example:**
Change `image: lab2-auth:latest` to `image: <your-account-id>.dkr.ecr.us-east-1.amazonaws.com/lab2-auth:latest`.

### 3. Deploy
```bash
# Apply namespace
kubectl apply -f k8s/namespace.yaml

# Apply all manifests
kubectl apply -f k8s/
```

### 4. Verify
```bash
kubectl get pods -n lab1-airbnb
kubectl get svc -n lab1-airbnb
```

### 5. Access
Get the LoadBalancer URL for the Gateway:
```bash
kubectl get svc gateway -n lab1-airbnb
```
Copy the `EXTERNAL-IP` and open it in your browser.

## Phase 3: Cleanup
Don't forget to delete the cluster when done to avoid costs!
```bash
eksctl delete cluster --name airbnb-cluster
```
