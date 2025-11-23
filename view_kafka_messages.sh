#!/bin/bash

# View Kafka Messages - Visualize booking events

KAFKA_CONTAINER=$(docker ps | grep kafka | awk '{print $1}' | head -1)

if [ -z "$KAFKA_CONTAINER" ]; then
    echo "❌ Kafka container not found"
    echo "Start Kafka with: docker-compose up -d kafka zookeeper"
    exit 1
fi

echo "=========================================="
echo "  Kafka Messages Viewer"
echo "=========================================="
echo ""
echo "Topic: booking-events"
echo "Press Ctrl+C to stop"
echo ""

# Check if kafka-console-consumer is available
if docker exec $KAFKA_CONTAINER kafka-console-consumer --version > /dev/null 2>&1; then
    echo "📨 Listening for new messages..."
    echo ""
    docker exec -it $KAFKA_CONTAINER kafka-console-consumer \
        --bootstrap-server localhost:9092 \
        --topic booking-events \
        --from-beginning \
        --property print.key=true \
        --property print.timestamp=true \
        --property key.separator=" | " \
        --property value.deserializer=org.apache.kafka.common.serialization.StringDeserializer
else
    echo "Using Python consumer instead..."
    echo ""
    python3 << 'EOF'
from kafka import KafkaConsumer
import json
from datetime import datetime

try:
    consumer = KafkaConsumer(
        'booking-events',
        bootstrap_servers=['localhost:9092'],
        value_deserializer=lambda m: json.loads(m.decode('utf-8')),
        key_deserializer=lambda k: k.decode('utf-8') if k else None,
        auto_offset_reset='earliest',
        consumer_timeout_ms=10000
    )
    
    print("📨 Listening for messages (10 second timeout)...")
    print("")
    
    for message in consumer:
        timestamp = datetime.fromtimestamp(message.timestamp / 1000).strftime('%Y-%m-%d %H:%M:%S')
        key = message.key or "N/A"
        value = message.value
        
        print(f"⏰ {timestamp}")
        print(f"🔑 Key: {key}")
        print(f"📋 Event Type: {value.get('event_type', 'N/A')}")
        print(f"📦 Data: {json.dumps(value.get('data', {}), indent=2)}")
        print("-" * 50)
        
except Exception as e:
    print(f"❌ Error: {e}")
    print("Make sure Kafka is running: docker-compose up -d kafka zookeeper")
EOF
fi

