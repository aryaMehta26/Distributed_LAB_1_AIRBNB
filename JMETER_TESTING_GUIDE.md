# JMeter Performance Testing Guide

## What is JMeter?

**Apache JMeter** is an open-source tool for:
- **Load Testing**: Simulating multiple users accessing your application
- **Performance Testing**: Measuring response times, throughput, and error rates
- **Stress Testing**: Finding the breaking point of your application

## How JMeter Works

1. **Creates Virtual Users (Threads)**: Simulates real users making requests
2. **Sends HTTP Requests**: Makes API calls to your backend
3. **Measures Performance**: Tracks response times, success/failure rates
4. **Generates Reports**: Creates graphs and statistics

## When to Do JMeter Testing?

### ⚠️ **IMPORTANT: When to Test**

**Option 1: Test NOW (Before Kafka/K8s)** ✅ **RECOMMENDED**
- **Pros:**
  - Establishes baseline performance
  - Identifies bottlenecks early
  - Easier to debug issues
  - Can compare before/after Kafka/K8s
- **Cons:**
  - Need to test again after Kafka/K8s integration
- **Best For:** Understanding current performance

**Option 2: Test AFTER Kafka/K8s** 
- **Pros:**
  - Tests the final production setup
  - Includes all optimizations
- **Cons:**
  - Harder to debug if issues occur
  - Can't compare improvements
  - More complex setup
- **Best For:** Final production testing

### 🎯 **RECOMMENDATION: Test BOTH**

1. **Test NOW** → Get baseline metrics
2. **Test AFTER Kafka/K8s** → Compare improvements
3. **Show in Report**: "Performance improved by X% after Kafka/K8s"

## Critical APIs to Test

Based on your requirements, test these endpoints:

### 1. **User Authentication** (Critical)
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user (with auth token)

### 2. **Property Data Fetching** (Critical)
- `GET /api/properties/search` - Search properties
- `GET /api/properties/{id}` - Get property details
- `GET /api/properties?owner_id={id}` - Get owner properties

### 3. **Booking Processing** (Critical)
- `POST /api/bookings` - Create booking (Traveler)
- `GET /api/bookings?role=traveler&traveler_id={id}` - Get traveler bookings
- `GET /api/bookings?role=owner&owner_id={id}` - Get owner bookings
- `PATCH /api/bookings/{id}` - Update booking status (Owner)

## Test Scenarios

### Scenario 1: Concurrent Travelers Making Bookings
- **Users**: 100, 200, 300, 400, 500 concurrent travelers
- **Actions**:
  1. Login as traveler
  2. Search properties
  3. View property details
  4. Create booking
  5. View bookings

### Scenario 2: Owners Responding to Bookings
- **Users**: 50, 100, 150, 200, 250 concurrent owners
- **Actions**:
  1. Login as owner
  2. View bookings
  3. Accept/Decline bookings
  4. View properties

### Scenario 3: Mixed Load
- **Users**: 100, 200, 300, 400, 500 total users
- **Mix**: 70% Travelers, 30% Owners
- **Actions**: All operations combined

## Metrics to Measure

1. **Response Time** (Average, Min, Max, Median)
   - How long each request takes
   - Target: < 500ms for most requests

2. **Throughput** (Requests per second)
   - How many requests the server handles per second
   - Higher is better

3. **Error Rate** (%)
   - Percentage of failed requests
   - Target: < 1%

4. **Concurrent Users**
   - How many users the system can handle simultaneously

## Step-by-Step Plan

### Phase 1: Setup (30 minutes)
1. Install JMeter
2. Create test plan structure
3. Configure test data (users, properties, bookings)

### Phase 2: Create Test Plans (2-3 hours)
1. **Authentication Test Plan**
   - Login test
   - Signup test
   - Token validation

2. **Property Test Plan**
   - Search properties
   - Get property details
   - Get owner properties

3. **Booking Test Plan**
   - Create booking (Traveler)
   - Get bookings (Traveler/Owner)
   - Update booking status (Owner)

### Phase 3: Run Tests (1-2 hours)
1. Test with 100 users
2. Test with 200 users
3. Test with 300 users
4. Test with 400 users
5. Test with 500 users

### Phase 4: Analyze Results (1-2 hours)
1. Generate graphs
2. Analyze bottlenecks
3. Document findings

## Expected Test Results Format

### Graph 1: Response Time vs Concurrent Users
- X-axis: Number of concurrent users (100, 200, 300, 400, 500)
- Y-axis: Average response time (ms)
- Lines: Different endpoints (login, search, booking)

### Graph 2: Throughput vs Concurrent Users
- X-axis: Number of concurrent users
- Y-axis: Requests per second
- Shows server capacity

### Graph 3: Error Rate vs Concurrent Users
- X-axis: Number of concurrent users
- Y-axis: Error percentage
- Shows when system breaks

## Analysis Questions to Answer

1. **Why does response time increase?**
   - Database connection pooling limits
   - MongoDB query performance
   - Server resource constraints

2. **Why does throughput plateau?**
   - Server CPU/Memory limits
   - Database connection limits
   - Network bandwidth

3. **How to improve performance?**
   - Add database indexes
   - Implement caching
   - Scale horizontally (K8s)
   - Optimize queries

## Files to Create

1. **`jmeter/`** directory structure:
   ```
   jmeter/
   ├── test-plans/
   │   ├── auth-test.jmx
   │   ├── property-test.jmx
   │   └── booking-test.jmx
   ├── test-data/
   │   ├── users.csv
   │   └── properties.csv
   └── results/
       ├── 100-users/
       ├── 200-users/
       └── ...
   ```

2. **Test Data Files**:
   - CSV files with test users
   - Property IDs for testing
   - Booking data

## Next Steps

1. **Install JMeter** (if not already installed)
2. **Create test plan structure**
3. **Configure test scenarios**
4. **Run tests for each user count**
5. **Generate reports and graphs**
6. **Analyze and document findings**

---

## Quick Start Commands

```bash
# Install JMeter (macOS)
brew install jmeter

# Or download from: https://jmeter.apache.org/download_jmeter.cgi

# Run JMeter GUI
jmeter

# Run test plan from command line
jmeter -n -t test-plan.jmx -l results.jtl -e -o report/
```

---

**Ready to start?** Let me know and I'll help you create the JMeter test plans!


