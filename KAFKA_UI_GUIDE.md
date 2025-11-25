# Kafka UI Guide - How to View Messages

## 🚀 Access Kafka UI

**URL:** http://localhost:8080

Kafka UI is now running and ready to view all Kafka messages!

---

## 📋 How to Use Kafka UI

### Step 1: Open Kafka UI
1. Open your browser
2. Go to: **http://localhost:8080**
3. You should see the Kafka UI dashboard

### Step 2: View Topics
1. Click on **"Topics"** in the left sidebar
2. You should see the **`booking-events`** topic
3. Click on the topic name to view details

### Step 3: View Messages
1. Click on **`booking-events`** topic
2. Go to the **"Messages"** tab
3. You'll see all booking events that were published

### Step 4: View Message Details
1. Click on any message to see:
   - **Key:** Booking ID
   - **Value:** Full booking event JSON
   - **Partition:** Which partition the message is in
   - **Offset:** Message position
   - **Timestamp:** When the message was published

---

## 🔍 What You'll See

### Booking Event Structure:
```json
{
  "event_type": "booking_created",
  "timestamp": "2025-11-23T...",
  "data": {
    "id": "booking_id",
    "property_id": "property_id",
    "traveler_id": "traveler_id",
    "start_date": "2025-12-01",
    "end_date": "2025-12-05",
    "guests": 2,
    "total_price": 600,
    "status": "PENDING",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

---

## 🧪 Generate Test Messages

To see messages in Kafka UI, create a booking:

```bash
./test_flow.sh
```

Or use the complete flow test:

```bash
./test_complete_flow.sh
```

Each booking creation will publish a `booking_created` event to Kafka!

---

## 📊 Features in Kafka UI

1. **Topics List:** See all Kafka topics
2. **Message Browser:** View all messages in a topic
3. **Message Details:** See full JSON payload
4. **Consumer Groups:** View consumer groups (if any)
5. **Brokers:** See Kafka broker information
6. **Real-time Updates:** Messages appear as they're published

---

## ✅ Verify Everything is Working

1. **Check Kafka UI is running:**
   ```bash
   docker-compose ps kafka-ui
   ```

2. **Create a booking to generate messages:**
   ```bash
   ./test_flow.sh
   ```

3. **View messages in Kafka UI:**
   - Open http://localhost:8080
   - Go to Topics → booking-events → Messages
   - You should see the booking event!

---

## 🐛 Troubleshooting

**Kafka UI not loading?**
```bash
docker-compose logs kafka-ui
```

**No messages showing?**
- Make sure Kafka is running: `docker-compose ps kafka`
- Create a booking to generate messages
- Check booking service logs: `docker-compose logs booking-service | grep kafka`

**Can't connect to Kafka?**
- Check Kafka is running: `docker-compose ps kafka`
- Check Zookeeper is running: `docker-compose ps zookeeper`
- Restart Kafka UI: `docker-compose restart kafka-ui`

---

**Happy Monitoring! 🎉**

