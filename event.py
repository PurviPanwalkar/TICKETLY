from datetime import datetime, timezone
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def normalize_datetime(value: datetime) -> datetime:
    # Store UTC as naive datetimes so SQLite comparisons are consistent.
    if value.tzinfo is not None:
        return value.astimezone(timezone.utc).replace(tzinfo=None)
    return value


class EventCreate(BaseModel):
    event_code: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=180)
    venue: str = Field(min_length=2, max_length=180)
    category: str = Field(min_length=2, max_length=80)
    description: str = ""
    starts_at: datetime
    ticket_price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    seats_available: int = Field(ge=0)

    @field_validator("starts_at")
    @classmethod
    def normalize_starts_at(cls, value):
        return normalize_datetime(value)


class EventUpdate(BaseModel):
    event_code: str | None = Field(default=None, min_length=2, max_length=50)
    name: str | None = Field(default=None, min_length=2, max_length=180)
    venue: str | None = Field(default=None, min_length=2, max_length=180)
    category: str | None = Field(default=None, min_length=2, max_length=80)
    description: str | None = None
    starts_at: datetime | None = None
    ticket_price: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    seats_available: int | None = Field(default=None, ge=0)

    @field_validator("starts_at")
    @classmethod
    def normalize_starts_at(cls, value):
        return normalize_datetime(value) if value is not None else value


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    description: str
    starts_at: datetime
    ticket_price: Decimal
    seats_available: int
    image_url: str | None = None


class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1)