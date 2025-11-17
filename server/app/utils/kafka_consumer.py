import json
import os
import asyncio
from typing import Callable, Dict, Any
from kafka import KafkaConsumer
from kafka.errors import KafkaError
import logging
from threading import Thread
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.booking import Booking, BookingStatus
from datetime import datetime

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
            bookings_topic = os.getenv("KAFKA_BOOKINGS_TOPIC", "bookings")
            
            try:
                self.consumer = KafkaConsumer(
                    bookings_topic,
                    bootstrap_servers=[bootstrap_servers],
                    value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                    key_deserializer=lambda k: k.decode('utf-8') if k else None,
                    group_id='booking-processor-group',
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
        
        This function:
        1. Validates booking data
        2. Checks property availability
        3. Updates booking status
        4. Publishes confirmation/failure events
        """
        db: Session = SessionLocal()
        try:
            booking_id = booking_data.get("id")
            if not booking_id:
                logger.error("Booking event missing ID")
                return
            
            booking = db.query(Booking).filter(Booking.id == booking_id).first()
            if not booking:
                logger.error(f"Booking {booking_id} not found in database")
                return
            
            # Simulate async processing (e.g., payment processing, availability check)
            # For now, we'll just validate and update status
            
            # Check if property is still available
            from app.models.property import Property
            property = db.query(Property).filter(Property.id == booking.property_id).first()
            
            if not property:
                booking.status = BookingStatus.CANCELLED
                booking.updated_at = datetime.utcnow()
                db.commit()
                logger.warning(f"Property {booking.property_id} not found, cancelling booking {booking_id}")
                self._publish_booking_failed(booking)
                return
            
            # Check for overlapping bookings (simplified check)
            overlapping = db.query(Booking).filter(
                Booking.property_id == booking.property_id,
                Booking.id != booking.id,
                Booking.status == BookingStatus.ACCEPTED,
                # Overlapping date ranges
                ((Booking.start_date <= booking.end_date) & (Booking.end_date >= booking.start_date))
            ).first()
            
            if overlapping:
                booking.status = BookingStatus.CANCELLED
                booking.updated_at = datetime.utcnow()
                db.commit()
                logger.warning(f"Property unavailable, cancelling booking {booking_id}")
                self._publish_booking_failed(booking)
                return
            
            # If all checks pass, accept the booking
            if booking.status == BookingStatus.PENDING:
                booking.status = BookingStatus.ACCEPTED
                booking.updated_at = datetime.utcnow()
                db.commit()
                logger.info(f"Booking {booking_id} accepted")
                self._publish_booking_confirmed(booking)
            
        except Exception as e:
            logger.error(f"Error processing booking: {e}", exc_info=True)
            db.rollback()
        finally:
            db.close()
    
    def _publish_booking_confirmed(self, booking: Booking):
        """Publish booking confirmed event"""
        from app.utils.kafka_producer import publish_booking_event
        confirmed_topic = os.getenv("KAFKA_BOOKING_CONFIRMED_TOPIC", "booking-confirmed")
        
        booking_data = {
            "id": booking.id,
            "property_id": booking.property_id,
            "traveler_id": booking.traveler_id,
            "status": booking.status.value,
            "total_price": booking.total_price,
            "updated_at": booking.updated_at.isoformat() if booking.updated_at else None
        }
        
        publish_booking_event(confirmed_topic, "booking_confirmed", booking_data, str(booking.id))
    
    def _publish_booking_failed(self, booking: Booking):
        """Publish booking failed event"""
        from app.utils.kafka_producer import publish_booking_event
        failed_topic = os.getenv("KAFKA_BOOKING_FAILED_TOPIC", "booking-failed")
        
        booking_data = {
            "id": booking.id,
            "property_id": booking.property_id,
            "traveler_id": booking.traveler_id,
            "status": booking.status.value,
            "updated_at": booking.updated_at.isoformat() if booking.updated_at else None
        }
        
        publish_booking_event(failed_topic, "booking_failed", booking_data, str(booking.id))
    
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

