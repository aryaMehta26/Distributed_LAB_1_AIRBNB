import json
import os
from typing import Dict, Any
from datetime import datetime, date
from kafka import KafkaProducer
from kafka.errors import KafkaError
import logging

logger = logging.getLogger(__name__)

def json_serializer(obj):
    """Custom JSON serializer for datetime and date objects"""
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")

class KafkaProducerSingleton:
    _instance = None
    _producer = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(KafkaProducerSingleton, cls).__new__(cls)
        return cls._instance
    
    def get_producer(self):
        if self._producer is None:
            bootstrap_servers = os.getenv(
                "KAFKA_BOOTSTRAP_SERVERS", 
                "localhost:9092"
            )
            try:
                self._producer = KafkaProducer(
                    bootstrap_servers=[bootstrap_servers],
                    value_serializer=lambda v: json.dumps(v, default=json_serializer).encode('utf-8'),
                    key_serializer=lambda k: k.encode('utf-8') if k else None,
                    acks='all',  # Wait for all replicas
                    retries=3,
                    max_in_flight_requests_per_connection=1
                )
                logger.info(f"Kafka producer connected to {bootstrap_servers}")
            except Exception as e:
                logger.error(f"Failed to create Kafka producer: {e}")
                self._producer = None
        return self._producer
    
    def close(self):
        if self._producer:
            self._producer.close()
            self._producer = None

def publish_booking_event(topic: str, event_type: str, booking_data: Dict[str, Any], key: str = None):
    """
    Publish a booking event to Kafka
    
    Args:
        topic: Kafka topic name
        event_type: Type of event (e.g., 'booking_created', 'booking_confirmed')
        booking_data: Booking data dictionary
        key: Optional partition key (e.g., booking_id)
    """
    producer_singleton = KafkaProducerSingleton()
    producer = producer_singleton.get_producer()
    
    if producer is None:
        logger.warning("Kafka producer not available, skipping event publish")
        return False
    
    event = {
        "event_type": event_type,
        "timestamp": booking_data.get("created_at") or booking_data.get("updated_at"),
        "data": booking_data
    }
    
    try:
        future = producer.send(
            topic,
            value=event,
            key=key or str(booking_data.get("id", ""))
        )
        # Wait for the send to complete
        record_metadata = future.get(timeout=10)
        logger.info(
            f"Published {event_type} event to topic {topic}, "
            f"partition {record_metadata.partition}, "
            f"offset {record_metadata.offset}"
        )
        return True
    except KafkaError as e:
        logger.error(f"Failed to publish event to Kafka: {e}")
        return False
    except Exception as e:
        logger.error(f"Unexpected error publishing event: {e}")
        return False

