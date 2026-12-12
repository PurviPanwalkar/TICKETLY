from datetime import datetime
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response,
    status,
    UploadFile,
    File,
)
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.event import Event
from app.models.booking import Booking
from app.models.user import User
from app.core.security import require_admin
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
    AddSeatsRequest,
)
from app.services.booking_service import get_event_or_404


router = APIRouter(prefix="/api/events", tags=["Events"])

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "events"

MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


def is_valid_image(data: bytes, content_type: str) -> bool:
    if content_type == "image/jpeg":
        return data.startswith(b"\xff\xd8\xff")

    if content_type == "image/png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")

    if content_type == "image/webp":
        return (
            len(data) >= 12
            and data[:4] == b"RIFF"
            and data[8:12] == b"WEBP"
        )

    return False


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
):
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(
            status_code=422,
            detail="min_price cannot exceed max_price",
        )

    stmt = select(Event).where(Event.starts_at > datetime.utcnow())

    if name:
        stmt = stmt.where(Event.name.ilike(f"%{name}%"))

    if venue:
        stmt = stmt.where(Event.venue.ilike(f"%{venue}%"))

    if category:
        stmt = stmt.where(Event.category.ilike(f"%{category}%"))

    if date_from:
        stmt = stmt.where(Event.starts_at >= date_from)

    if date_to:
        stmt = stmt.where(Event.starts_at <= date_to)

    if min_price is not None:
        stmt = stmt.where(Event.ticket_price >= min_price)

    if max_price is not None:
        stmt = stmt.where(Event.ticket_price <= max_price)

    return list(db.scalars(stmt.order_by(Event.starts_at.asc())).all())


@router.get("", response_model=list[EventResponse])
def list_events(db: Session = Depends(get_db), upcoming: bool = True):
    stmt = select(Event).order_by(Event.starts_at.asc())

    if upcoming:
        stmt = stmt.where(Event.starts_at > datetime.utcnow())

    return list(db.scalars(stmt).all())


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    event = Event(**payload.model_dump())

    db.add(event)

    try:
        db.commit()
        db.refresh(event)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Event code already exists",
        )

    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    event = get_event_or_404(db, event_id)

    for field, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(event, field, value)

    try:
        db.commit()
        db.refresh(event)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Event code already exists",
        )

    return event


@router.post("/{event_id}/image", response_model=EventResponse)
async def upload_event_image(
    event_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    event = get_event_or_404(db, event_id)

    extension = Path(image.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed.",
        )

    expected_content_type = ALLOWED_EXTENSIONS[extension]

    if image.content_type != expected_content_type:
        raise HTTPException(
            status_code=400,
            detail="Image file type does not match its extension.",
        )

    data = await image.read(MAX_IMAGE_SIZE + 1)

    if not data:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty.",
        )

    if len(data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 5 MB.",
        )

    if not is_valid_image(data, expected_content_type):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid supported image.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename

    file_path.write_bytes(data)

    old_image_url = event.image_url

    event.image_url = f"/uploads/{filename}"

    try:
        db.commit()
        db.refresh(event)

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise

    # Remove the previous uploaded image after successful replacement.
    if old_image_url and old_image_url.startswith("/uploads/"):
        old_filename = Path(old_image_url).name
        old_path = UPLOAD_DIR / old_filename

        if old_path.is_file():
            old_path.unlink()

    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    event = get_event_or_404(db, event_id)

    if db.scalar(select(Booking.id).where(Booking.event_id == event_id)):
        raise HTTPException(
            status_code=409,
            detail="Cannot delete an event with booking history",
        )

    db.delete(event)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    event = get_event_or_404(db, event_id)

    event.seats_available += payload.seats

    db.commit()
    db.refresh(event)

    return event