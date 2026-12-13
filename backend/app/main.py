import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select, inspect, text

from app.core.config import CORS_ORIGINS, ADMIN_EMAIL, ADMIN_PASSWORD
from app.core.security import hash_password
from app.database import Base, engine, SessionLocal
from app.models import User, Event, Booking
from app.routers import auth, events, bookings


# Directory for uploaded event images
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads" / "events"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


app = FastAPI(
    title="TICKETLY API",
    description="Event Discovery and Ticket Booking Platform",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():

    Base.metadata.create_all(bind=engine)

    # Add image_url to existing SQLite databases if necessary.
    inspector = inspect(engine)

    if "events" in inspector.get_table_names():
        columns = [
            column["name"]
            for column in inspector.get_columns("events")
        ]

        if "image_url" not in columns:
            with engine.begin() as connection:
                connection.execute(
                    text(
                        "ALTER TABLE events ADD COLUMN image_url VARCHAR(500)"
                    )
                )

    # Bootstrap admin account.
    if ADMIN_EMAIL and ADMIN_PASSWORD:

        db = SessionLocal()

        try:
            email = ADMIN_EMAIL.lower()

            admin = db.scalar(
                select(User).where(User.email == email)
            )

            if admin is None:
                db.add(
                    User(
                        name="TICKETLY Admin",
                        email=email,
                        password_hash=hash_password(ADMIN_PASSWORD),
                        role="admin",
                    )
                )

                db.commit()

        finally:
            db.close()


# Serve uploaded images.
app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads",
)


app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/")
def root():
    return {
        "message": "Welcome to TICKETLY",
        "status": "running",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "TICKETLY",
        "version": "1.0.0",
    }