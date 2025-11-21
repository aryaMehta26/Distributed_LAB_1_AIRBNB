import json
import os
import logging
from typing import Dict, Any
from threading import Thread
from kafka import KafkaConsumer
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
from app.config import settings
from app.models.booking import BookingStatus

logger = logging.getLogger(__name__)

class BookingEventConsumer:
    def __init__(self):
        self.consumer = None
        self.running = False
        self.thread = None
        
    def _get_consumer(self):
        if self.consumer is None:
            bootstrap_servers = os.getenv(
                "KAFKA_BOOTSTRAP_SERVERS",
                "localhost:9092"
            )
            bookings_topic = os.getenv("KAFKA_BOOKINGS_TOPIC", "booking-events")
            
            try:
                self.consumer = KafkaConsumer(
                    bookings_topic,
                    bootstrap_servers=[bootstrap_servers],
                    value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                    key_deserializer=lambda k: k.decode('utf-8') if k else None,
                    group_id='owner-service-group',
                    auto_offset_reset='earliest',
                    enable_auto_commit=True,
                    consumer_timeout_ms=1000
                )
                logger.info(f"Kafka consumer connected to {bootstrap_servers}, topic: {bookings_topic}")
            except Exception as e:
                logger.error(f"Failed to create Kafka consumer: {e}")
                self.consumer = None
        return self.consumer
    
    def process_booking(self, booking_data: Dict[str, Any]):
        """
        Process a booking event asynchronously
        """
        # Use synchronous MongoClient for the thread
        client = MongoClient(settings.MONGODB_CONNECTION_STRING)
        db = client[settings.MONGODB_DB_NAME]
        
        try:
            booking_id = booking_data.get("id")
            if not booking_id:
                logger.error("Booking event missing ID")
                return
            
            try:
                obj_id = ObjectId(booking_id)
            except:
                logger.error(f"Invalid booking ID format: {booking_id}")
                return

            booking = db["bookings"].find_one({"_id": obj_id})
            if not booking:
                logger.error(f"Booking {booking_id} not found in database")
                return
            
            # Check if property is still available
            property_id = booking.get("property_id")
            property_doc = db["properties"].find_one({"_id": property_id})
            
            if not property_doc:
                db["bookings"].update_one(
                    {"_id": obj_id},
                    {"$set": {"status": BookingStatus.CANCELLED, "updated_at": datetime.utcnow()}}
                )
                logger.warning(f"Property {property_id} not found, cancelling booking {booking_id}")
                self._publish_booking_failed(booking)
                return
            
            # Check for overlapping bookings
            start_date = booking.get("start_date") # These might be strings from JSON
            end_date = booking.get("end_date")
            
            # Convert strings to datetime if needed (depends on how they are stored/sent)
            # Assuming they are stored as datetime in DB, but JSON has strings.
            # But here we are reading from DB 'booking' doc which has datetime objects if PyMongo loaded them.
            # However, the 'booking_data' from Kafka has strings.
            # We should use the data from DB 'booking' doc for comparison.
            
            start_date = booking.get("start_date")
            end_date = booking.get("end_date")

            overlapping = db["bookings"].find_one({
                "property_id": property_id,
                "_id": {"$ne": obj_id},
                "status": BookingStatus.ACCEPTED,
                "$or": [
                    {"start_date": {"$lte": start_date}, "end_date": {"$gte": start_date}},
                    {"start_date": {"$lte": end_date}, "end_date": {"$gte": end_date}},
                    {"start_date": {"$gte": start_date}, "end_date": {"$lte": end_date}}
                ]
            })
            
            if overlapping:
                db["bookings"].update_one(
                    {"_id": obj_id},
                    {"$set": {"status": BookingStatus.CANCELLED, "updated_at": datetime.utcnow()}}
                )
                logger.warning(f"Property unavailable, cancelling booking {booking_id}")
                self._publish_booking_failed(booking)
                return
            
            # If all checks pass, we just log it. The Owner needs to manually accept it.
            # But the prompt says "Owner service consumes the event to Accept/Cancel bookings".
            # If this is automatic acceptance, we do it here.
            # But usually owner accepts manually.
            # Let's assume this consumer just validates and maybe Auto-Rejects if invalid.
            # If valid, it leaves it as PENDING for owner to accept.
            
            logger.info(f"Booking {booking_id} validated and ready for owner review")
            
        except Exception as e:
            logger.error(f"Error processing booking: {e}", exc_info=True)
        finally:
            client.close()
    
    def _publish_booking_confirmed(self, booking: Dict[str, Any]):
        # Implementation for publishing confirmation (if needed)
        pass
    
    def _publish_booking_failed(self, booking: Dict[str, Any]):
        """Publish booking failed event"""
        from app.utils.kafka_producer import publish_booking_event
        failed_topic = os.getenv("KAFKA_BOOKING_FAILED_TOPIC", "booking-failed")
        
        booking_data = {
            "id": str(booking["_id"]),
            "property_id": str(booking["property_id"]),
            "traveler_id": str(booking["traveler_id"]),
            "status": "CANCELLED",
            "updated_at": datetime.utcnow().isoformat()
        }
        
        publish_booking_event(failed_topic, "booking_failed", booking_data, str(booking["_id"]))
    
    def _consume_loop(self):
        """Main consumption loop running in background thread"""
        consumer = self._get_consumer()
        if not consumer:
            logger.error("Consumer not available")
            return
        
        self.running = True
        logger.info("Starting Kafka consumer loop...")
        
        try:
            while self.running:
                message_pack = consumer.poll(timeout_ms=1000)
                for topic_partition, messages in message_pack.items():
                    for message in messages:
                        try:
                            event = message.value
                            event_type = event.get("event_type")
                            data = event.get("data", {})
                            
                            logger.info(f"Received event: {event_type} for booking {data.get('id')}")
                            
                            if event_type == "booking_created":
                                self.process_booking(data)
                            else:
                                logger.warning(f"Unknown event type: {event_type}")
                                
                        except Exception as e:
                            logger.error(f"Error processing message: {e}", exc_info=True)
        except Exception as e:
            logger.error(f"Consumer loop error: {e}", exc_info=True)
        finally:
            if consumer:
                consumer.close()
            logger.info("Kafka consumer stopped")
    
    def start(self):
        """Start the consumer in a background thread"""
        if self.running:
            logger.warning("Consumer already running")
            return
        
        self.thread = Thread(target=self._consume_loop, daemon=True)
        self.thread.start()
        logger.info("Kafka consumer thread started")
    
    def stop(self):
        """Stop the consumer"""
        self.running = False
        if self.thread:
            self.thread.join(timeout=5)
        logger.info("Kafka consumer stopped")

# Global consumer instance
_consumer_instance = None

def get_booking_consumer() -> BookingEventConsumer:
    """Get or create the global consumer instance"""
    global _consumer_instance
    if _consumer_instance is None:
        _consumer_instance = BookingEventConsumer()
    return _consumer_instance
