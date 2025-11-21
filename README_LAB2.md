# 🏠 Airbnb Clone - Lab 2: Distributed Architecture

This version of the Airbnb Clone has been enhanced with Microservices, Docker, Kubernetes, Kafka, MongoDB, and Redux.

## 🏗️ Architecture

### Microservices
- **Auth Service** (`:8001`): User authentication and profile management.
- **Property Service** (`:8002`): Property listings and search.
- **Booking Service** (`:8003`): Booking creation (Traveler).
- **Owner Service** (`:8004`): Booking management (Owner).
- **Gateway**: Nginx reverse proxy routing traffic to services.

### Data & Messaging
- **Database**: MongoDB (replacing MySQL).
- **Messaging**: Apache Kafka for async booking events.
  - `booking_created`: Produced by Booking Service -> Consumed by Owner Service.
  - `booking_confirmed/failed`: Produced by Owner Service -> Consumed by Booking Service (Logs).

### Frontend
- **State Management**: Redux Toolkit (Auth, Properties, Bookings).

## 🚀 Running with Docker Compose (Local)

To run the entire stack locally:

```bash
# Build and start all services
docker-compose up --build
```

Access the application at `http://localhost:3000`.

## ☸️ Running on Kubernetes

1. **Start Minikube/Cluster**:
   ```bash
   minikube start
   ```

2. **Apply Manifests**:
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/
   ```

3. **Access Gateway**:
   ```bash
   minikube service gateway -n lab1-airbnb
   ```

## 🧪 Testing

### JMeter
Open `tests/lab2_test_plan.jmx` in Apache JMeter to run performance tests on Login and Search endpoints.

### Manual Verification
1. **Signup/Login**: Verify JWT token is stored in Redux (check DevTools).
2. **Search**: Verify properties are fetched via Redux.
3. **Booking**:
   - Create a booking as Traveler.
   - Check logs of Owner Service to see Kafka event consumption.
   - Login as Owner and accept the booking.

## 📁 Project Structure

```
LAB 1/
├── client/                 # React + Redux Frontend
├── services/
│   ├── auth/              # Auth Microservice
│   ├── property/          # Property Microservice
│   ├── booking/           # Booking Microservice
│   ├── owner/             # Owner Microservice
│   └── gateway/           # Nginx Gateway
├── k8s/                   # Kubernetes Manifests
├── tests/                 # JMeter Test Plans
└── docker-compose.yml     # Local orchestration
```
