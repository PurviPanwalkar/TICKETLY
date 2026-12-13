from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    event_code: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(180), index=True, nullable=False
    )

    venue: Mapped[str] = mapped_column(
        String(180), index=True, nullable=False
    )

    category: Mapped[str] = mapped_column(
        String(80), index=True, nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text, default="", nullable=False
    )

    starts_at: Mapped[datetime] = mapped_column(
        DateTime, index=True, nullable=False
    )

    ticket_price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False
    )

    seats_available: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    # Uploaded event image path
    image_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    bookings = relationship("Booking", back_populates="event")