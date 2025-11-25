# What is Kafka? - Simple Explanation

## 🎯 What is Kafka?

**Apache Kafka** is a **message broker** - think of it as a **postal service** for your applications.

### Real-World Analogy:
- **Traditional way (without Kafka):** Service A directly calls Service B (like calling someone on the phone)
- **With Kafka:** Service A sends a message to Kafka, and Service B can read it when ready (like sending a letter through the mail)

### Why Use Kafka?

1. **Decoupling:** Services don't need to know about each other
2. **Reliability:** Messages are stored and can be replayed
3. **Scalability:** Handle millions of messages per second
4. **Event-Driven:** React to events as they happen

---

## 📨 What Messages Are Published When You Create a Booking?

### When a booking is created, this event is published to Kafka:

**Topic:** `booking-events`

**Event Type:** `booking_created`

**Message Structure:**
```json
{
  "event_type": "booking_created",
  "timestamp": "2025-11-23T14:00:00.000000",
  "data": {
    "id": "692384387c2d5c3a1ea690be",
    "property_id": "69238438106167587b11775a",
    "traveler_id": "6923843851672b7f4684f08e",
    "start_date": "2025-11-30T00:00:00",
    "end_date": "2025-12-03T00:00:00",
    "guests": 4,
    "total_price": 750.0,
    "status": "PENDING",
    "created_at": "2025-11-23T14:00:00.000000",
    "updated_at": "2025-11-23T14:00:00.000000"
  }
}
```

### What This Message Contains:

- **event_type:** What happened (`booking_created`)
- **timestamp:** When it happened
- **data:** All booking details:
  - Booking ID
  - Property ID (which property was booked)
  - Traveler ID (who made the booking)
  - Dates (check-in and check-out)
  - Number of guests
  - Total price
  - Status (PENDING, ACCEPTED, CANCELLED)

---

## 🔍 How to Monitor Kafka Messages

### Method 1: Kafka UI (Easiest)

1. **Open Kafka UI:** http://localhost:8080
2. **Click "Topics"** in left sidebar
3. **Click "booking-events"** topic
4. **Go to "Messages" tab**
5. **You'll see all booking events!**

### Method 2: Check Logs

```bash
docker-compose logs booking-service | grep -i "kafka\|publish"
```

You'll see:
```
Published booking_created event to topic booking-events, partition 0, offset 123
```

### Method 3: Kafka Console Consumer

```bash
docker-compose exec kafka kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic booking-events \
  --from-beginning
```

---

## 📊 What Happens When You Create a Booking?

### Step-by-Step Flow:

1. **Traveler creates booking** → Booking saved to MongoDB
2. **Booking service publishes event** → Sends message to Kafka topic `booking-events`
3. **Kafka stores the message** → Message is persisted
4. **Other services can consume** → Any service can read this event later

### Why This Matters:

- **Analytics Service:** Can track booking trends
- **Notification Service:** Can send emails/SMS to owner
- **Payment Service:** Can process payments
- **Reporting Service:** Can generate reports
- **All without the booking service knowing about them!**

---

## 🎯 Key Concepts

### Topic
- A **category** or **channel** for messages
- Our topic: `booking-events`

### Producer
- **Sends** messages to Kafka
- Our producer: `booking-service` (when creating bookings)

### Consumer
- **Reads** messages from Kafka
- Could be: analytics service, notification service, etc.

### Message/Event
- The **data** being sent
- Our message: Booking details in JSON format

---

## ✅ What to Monitor

When you create a booking, monitor:

1. **Event Type:** Should be `booking_created`
2. **Booking ID:** Unique identifier
3. **Status:** Should be `PENDING` initially
4. **Property ID:** Which property was booked
5. **Traveler ID:** Who made the booking
6. **Dates:** Check-in and check-out dates
7. **Price:** Total booking price

---

## 🧪 Test It Yourself

1. **Create a booking:**
   ```bash
   ./test_flow.sh
   ```

2. **View in Kafka UI:**
   - Open http://localhost:8080
   - Topics → booking-events → Messages
   - You'll see the `booking_created` event!

3. **Check the message details:**
   - Click on any message
   - See the full JSON with all booking information

---

## 💡 Summary

**Kafka = Message Queue System**

**When you create a booking:**
- ✅ Booking saved to database
- ✅ Event published to Kafka topic `booking-events`
- ✅ Message contains all booking details
- ✅ Other services can react to this event

**Monitor in Kafka UI at:** http://localhost:8080

**Every booking creation = One Kafka message!** 📨

