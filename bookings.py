from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.booking import Booking
from app.models.event import Event
from app.core.security import get_current_user
from app.schemas.booking import BookTicketsRequest, BookingResponse
from app.services.booking_service import create_booking, cancel_booking, booking_to_response

router = APIRouter(prefix="/api", tags=["Bookings"])

@router.post("/events/{event_id}/book", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def book_event(
    event_id: int,
    payload: BookTicketsRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return create_booking(db, user.id, event_id, payload.tickets)

@router.get("/bookings/me", response_model=list[BookingResponse])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.execute(
        select(Booking, Event)
        .join(Event, Booking.event_id == Event.id)
        .where(Booking.user_id == user.id)
        .order_by(Booking.booked_at.desc())
    ).all()
    return [booking_to_response(booking, event) for booking, event in rows]

@router.post("/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_my_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return cancel_booking(db, user.id, booking_id)
