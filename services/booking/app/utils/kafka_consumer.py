import json
import os
import logging
from threading import Thread
from typing import Dict, Any, Optional

from kafka import KafkaConsumer
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime

from app.config import settings
from app.models.booking import BookingStatus, BOOKING_COLLECTION

logger = logging.getLogger(__name__)


class BookingStatusConsumer:
    """
    Consumes Kafka events published by the Owner service (accept/decline/cancel)
    so the Booking service (Traveler view) stays in sync asynchronously.
    """

    def __init__(self):
        self.consumer: Optional[KafkaConsumer] = None
        self.thread: Optional[Thread] = None
        self.running: bool = False

    def _get_consumer(self) -> Optional[KafkaConsumer]:
        if self.consumer is not None:
            return self.consumer

        bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        topic = os.getenv("KAFKA_BOOKING_STATUS_TOPIC", "booking-events")
        group_id = os.getenv("KAFKA_BOOKING_STATUS_GROUP", "booking-service-status")

        try:
            self.consumer = KafkaConsumer(
                topic,
                bootstrap_servers=[bootstrap_servers],
                value_deserializer=lambda v: json.loads(v.decode("utf-8")),
                key_deserializer=lambda k: k.decode("utf-8") if k else None,
                group_id=group_id,
                auto_offset_reset="earliest",
                enable_auto_commit=True,
                consumer_timeout_ms=1000,
            )
            logger.info(
                "Booking status consumer connected to %s (topic=%s, group=%s)",
                bootstrap_servers,
                topic,
                group_id,
            )
        except Exception as exc:
            logger.error("Failed to create Kafka consumer: %s", exc, exc_info=True)
            self.consumer = None

        return self.consumer

    def _connect_db(self) -> MongoClient:
        return MongoClient(settings.MONGODB_CONNECTION_STRING)

    def _map_status(self, event_type: str, payload_status: Optional[str]) -> Optional[str]:
        if payload_status:
            return payload_status

        mapping = {
            "booking_accepted": BookingStatus.ACCEPTED.value,
            "booking_confirmed": BookingStatus.ACCEPTED.value,
            "booking_cancelled": BookingStatus.CANCELLED.value,
            "booking_declined": BookingStatus.CANCELLED.value,
            "booking_failed": BookingStatus.CANCELLED.value,
            "booking_completed": BookingStatus.COMPLETED.value,
        }
        return mapping.get(event_type)

    def _handle_event(self, event: Dict[str, Any]) -> None:
        event_type = event.get("event_type")
        data = event.get("data") or {}

        if not event_type:
            logger.warning("Kafka event missing type: %s", event)
            return

        # Ignore traveler-produced events (booking_created) here
        new_status = self._map_status(event_type, data.get("status"))
        if not new_status:
            logger.debug("Skipping unrelated event type: %s", event_type)
            return

        booking_id = data.get("id")
        if not booking_id:
            logger.warning("Status event missing booking id: %s", event)
            return

        try:
            booking_obj_id = ObjectId(booking_id)
        except Exception:
            logger.error("Invalid booking id in status event: %s", booking_id)
            return

        timestamp = data.get("updated_at") or event.get("timestamp")
        try:
            updated_at = datetime.fromisoformat(timestamp) if timestamp else datetime.utcnow()
        except Exception:
            updated_at = datetime.utcnow()

        client = self._connect_db()
        db = client[settings.MONGODB_DB_NAME]

        try:
            result = db[BOOKING_COLLECTION].update_one(
                {"_id": booking_obj_id},
                {
                    "$set": {
                        "status": new_status,
                        "updated_at": updated_at,
                        "status_source": event_type,
                    }
                },
            )

            if result.matched_count == 0:
                logger.warning(
                    "Booking %s not found while handling status event %s",
                    booking_id,
                    event_type,
                )
            else:
                logger.info(
                    "Booking %s updated to %s via event %s",
                    booking_id,
                    new_status,
                    event_type,
                )
        except Exception as exc:
            logger.error("Failed to update booking %s: %s", booking_id, exc, exc_info=True)
        finally:
            client.close()

    def _consume_loop(self) -> None:
        consumer = self._get_consumer()
        if consumer is None:
            logger.error("Kafka consumer not initialized; aborting loop")
            return

        self.running = True
        logger.info("Booking status consumer loop started")

        try:
            while self.running:
                message_pack = consumer.poll(timeout_ms=1000)
                for messages in message_pack.values():
                    for message in messages:
                        try:
                            self._handle_event(message.value)
                        except Exception as exc:
                            logger.error("Error processing Kafka message: %s", exc, exc_info=True)
        except Exception as exc:
            logger.error("Kafka consumer loop error: %s", exc, exc_info=True)
        finally:
            if consumer:
                consumer.close()
            self.running = False
            logger.info("Booking status consumer loop stopped")

    def start(self) -> None:
        if self.running:
            logger.warning("Booking status consumer already running")
            return

        self.thread = Thread(target=self._consume_loop, daemon=True)
        self.thread.start()

    def stop(self) -> None:
        self.running = False
        if self.thread:
            self.thread.join(timeout=5)
        if self.consumer:
            self.consumer.close()
            self.consumer = None


_consumer_instance: Optional[BookingStatusConsumer] = None


def get_booking_status_consumer() -> BookingStatusConsumer:
    global _consumer_instance
    if _consumer_instance is None:
        _consumer_instance = BookingStatusConsumer()
    return _consumer_instance

