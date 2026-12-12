from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field


class BookTicketsRequest(BaseModel):
    tickets: int = Field(ge=1)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    event_name: str
    event_venue: str
    event_starts_at: datetime
    tickets: int
    ticket_price: Decimal
    total_price: Decimal
    booked_at: datetime
    status: str