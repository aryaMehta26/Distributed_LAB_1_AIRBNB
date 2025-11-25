# 🏡 Airbnb Distributed Microservices Platform

> **A cloud-native, distributed version of the Airbnb platform built with Microservices, Event-Driven Architecture, and AI-powered features.**

![Airbnb Platform](https://img.shields.io/badge/Status-Active-success)
![Kubernetes](https://img.shields.io/badge/Kubernetes-EKS-blue)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED)
![Python](https://img.shields.io/badge/Backend-FastAPI-009688)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB)
![Kafka](https://img.shields.io/badge/Messaging-Kafka-231F20)

---

## 📖 Overview

This project is a robust, scalable, and distributed implementation of the Airbnb platform. It transitions from a monolithic architecture to a **Microservices Architecture**, leveraging modern cloud-native technologies to ensure high availability, fault tolerance, and independent scaling of components.

The platform is designed to handle real-world scenarios including user authentication, property management, booking workflows, and an intelligent AI concierge, all orchestrated via **Kubernetes on AWS EKS**.

---

## 🏗️ Architecture & Tech Stack

### **Core Architecture**
- **Microservices**: Decomposed into domain-specific services (Auth, Property, Booking, Owner, Agent).
- **Event-Driven**: Uses **Apache Kafka** for asynchronous communication between services (e.g., booking confirmations triggering notifications).
- **Containerization**: All services are Dockerized for consistent deployment environments.
- **Orchestration**: Deployed on **Amazon EKS (Elastic Kubernetes Service)** for automated scaling and management.

### **Technology Stack**

| Component | Technology | Description |
|-----------|------------|-------------|
| **Frontend** | React + Vite | High-performance SPA with TailwindCSS for styling. |
| **API Gateway** | Nginx / Custom | Unified entry point routing requests to appropriate microservices. |
| **Auth Service** | Python (FastAPI) | JWT-based authentication and user management. |
| **Property Service** | Python (FastAPI) | Manages property listings, details, and search. |
| **Booking Service** | Python (FastAPI) | Handles reservation logic and state management. |
| **Owner Service** | Python (FastAPI) | Dedicated dashboard and logic for property hosts. |
| **AI Agent** | LangChain + Ollama | **AI Concierge** providing personalized travel itineraries. |
| **Database** | MongoDB | NoSQL database for flexible data storage across services. |
| **Messaging** | Apache Kafka | Event streaming platform for decoupling services. |
| **Infrastructure** | AWS EKS, ECR | Enterprise-grade Kubernetes cluster and container registry. |

---

## 🚀 Key Features

### 1. **Distributed Microservices**
Each core function (Auth, Booking, etc.) runs as an independent service. This allows for:
- **Independent Scaling**: Scale the Booking service during holidays without touching the Auth service.
- **Fault Isolation**: A crash in the Owner service doesn't bring down the entire platform.

### 2. **Event-Driven Booking Flow**
When a user books a property:
1.  **Booking Service** creates a "Pending" reservation.
2.  An event is published to **Kafka**.
3.  **Owner Service** consumes the event and updates the host's dashboard.
4.  **Notification Service** (future) can listen to send emails/SMS.

### 3. **AI Concierge (Agent Service)** 🤖
An intelligent travel assistant powered by **Ollama (Llama 3)** and **LangChain**.
- **Personalized Itineraries**: Generates day-by-day trip plans based on location, budget, and interests.
- **Context Aware**: Understands the user's booking details to provide relevant suggestions.
- **Local LLM**: Runs entirely within the cluster/local network for privacy and speed.

### 4. **Cloud-Native Deployment**
- **AWS ECR**: Docker images are stored securely in Amazon Elastic Container Registry.
- **AWS EKS**: The application runs on a managed Kubernetes cluster with LoadBalancers exposing services to the internet.

---

## 🛠️ Deployment Guide

### **Prerequisites**
- AWS CLI configured with appropriate permissions.
- `kubectl` and `eksctl` installed.
- Docker Desktop running locally.

### **1. Build & Push Images**
We use a unified build pipeline to tag and push images to AWS ECR.

```bash
# Example for Auth Service
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
docker build -t auth:latest services/auth/
docker tag auth:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/airbnb-auth:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/airbnb-auth:latest
```

### **2. Infrastructure Provisioning**
The EKS cluster is provisioned using `eksctl`:

```bash
eksctl create cluster \
  --name airbnb-demo \
  --region us-east-1 \
  --nodegroup-name demo-nodes \
  --node-type t3.micro \
  --nodes 2 \
  --managed
```

### **3. Kubernetes Deployment**
Services are deployed using standard Kubernetes manifests (`Deployment` and `Service` resources).

```bash
kubectl apply -f k8s/
```

### **4. Verification**
Check the status of your pods and services:

```bash
kubectl get pods
kubectl get svc
```

---

## 📂 Project Structure

```
├── agent/                # AI Concierge Service (LangChain/Ollama)
├── client/               # React Frontend Application
├── k8s/                  # Kubernetes Manifests (*.yaml)
├── services/
│   ├── auth/             # Authentication Microservice
│   ├── booking/          # Booking Management Microservice
│   ├── gateway/          # API Gateway
│   ├── owner/            # Host Management Microservice
│   └── property/         # Property Listings Microservice
├── tests/                # JMeter Performance Tests
├── docker-compose.yml    # Local Development Setup
└── README.md             # Project Documentation
```

---

## 🧪 Testing & Performance

- **JMeter Integration**: Comprehensive test plans (`tests/lab2_test_plan.jmx`) are included to simulate high concurrent user loads.
- **Scalability**: The EKS cluster is configured to handle scaling events based on CPU/Memory usage.

---

## 👨‍💻 Contributors

- **Arya Mehta** - *Lead Architect & Developer*

---

*Built with ❤️ for Distributed Systems Lab.*
