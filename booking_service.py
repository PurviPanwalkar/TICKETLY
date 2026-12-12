from datetime import datetime
from decimal import Decimal
from fastapi import HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.models.event import Event
from app.models.booking import Booking

def get_event_or_404(db: Session, event_id: int) -> Event:
    event = db.get(Event, event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

def is_upcoming(event: Event) -> bool:
    return event.starts_at > datetime.utcnow()

def booking_to_response(booking: Booking, event: Event) -> dict:
    return {
        "id": booking.id,
        "user_id": booking.user_id,
        "event_id": booking.event_id,
        "event_name": event.name,
        "event_venue": event.venue,
        "event_starts_at": event.starts_at,
        "tickets": booking.tickets,
        "ticket_price": booking.ticket_price,
        "total_price": booking.total_price,
        "booked_at": booking.booked_at,
        "status": booking.status,
    }

def create_booking(db: Session, user_id: int, event_id: int, tickets: int) -> dict:
    event = get_event_or_404(db, event_id)
    if not is_upcoming(event):
        raise HTTPException(status_code=400, detail="Past events cannot be booked")

    # Atomic conditional update prevents two concurrent buyers overselling the last seats.
    result = db.execute(
        update(Event)
        .where(
            Event.id == event_id,
            Event.seats_available >= tickets,
            Event.starts_at > datetime.utcnow(),
        )
        .values(seats_available=Event.seats_available - tickets)
    )
    if result.rowcount != 1:
        db.rollback()
        event = get_event_or_404(db, event_id)
        if not is_upcoming(event):
            raise HTTPException(status_code=400, detail="Past events cannot be booked")
        raise HTTPException(status_code=409, detail="Not enough tickets available")

    price = Decimal(str(event.ticket_price))
    booking = Booking(
        user_id=user_id,
        event_id=event_id,
        tickets=tickets,
        ticket_price=price,
        total_price=price * tickets,
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    db.refresh(event)
    return booking_to_response(booking, event)

def cancel_booking(db: Session, user_id: int, booking_id: int) -> dict:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != user_id:
        raise HTTPException(status_code=403, detail="You can only cancel your own bookings")
    if booking.status == "cancelled":
        raise HTTPException(status_code=409, detail="Booking has already been cancelled")

    event = get_event_or_404(db, booking.event_id)
    if not is_upcoming(event):
        raise HTTPException(status_code=400, detail="Cancellation is allowed only before the event starts")

    # Conditional status update makes duplicate cancellation attempts safe.
    result = db.execute(
        update(Booking)
        .where(Booking.id == booking_id, Booking.user_id == user_id, Booking.status == "confirmed")
        .values(status="cancelled")
    )
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(status_code=409, detail="Booking has already been cancelled")

    db.execute(
        update(Event)
        .where(Event.id == event.id)
        .values(seats_available=Event.seats_available + booking.tickets)
    )
    db.commit()
    db.refresh(booking)
    db.refresh(event)
    return booking_to_response(booking, event)
