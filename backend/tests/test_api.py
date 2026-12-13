from datetime import datetime, timedelta
from app.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password

def register(client, email="user@example.com"):
    response = client.post("/api/auth/register", json={
        "name": "Test User", "email": email, "password": "password123"
    })
    assert response.status_code == 201
    return response.json()

def login(client, email="user@example.com"):
    response = client.post("/api/auth/login", json={
        "email": email, "password": "password123"
    })
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}

def make_admin(client):
    # Test-only promotion in the isolated test database.
    from app.database import get_db
    test_db_dependency = client.app.dependency_overrides[get_db]
    db_generator = test_db_dependency()
    db = next(db_generator)
    try:
        user = User(name="Admin", email="admin@example.com",
                    password_hash=hash_password("password123"), role="admin")
        db.add(user)
        db.commit()
    finally:
        try:
            next(db_generator)
        except StopIteration:
            pass
    return login(client, "admin@example.com")

def event_payload(code="EVT-001", seats=5):
    return {
        "event_code": code,
        "name": "TICKETLY Live",
        "venue": "Mumbai Arena",
        "category": "concert",
        "description": "Test event",
        "starts_at": (datetime.utcnow() + timedelta(days=10)).isoformat(),
        "ticket_price": "500.00",
        "seats_available": seats,
    }

def test_health(client):
    assert client.get("/api/health").json()["status"] == "healthy"

def test_register_login_and_current_user(client):
    register(client)
    headers = login(client)
    assert client.get("/api/auth/me", headers=headers).status_code == 200

def test_duplicate_email_rejected(client):
    register(client)
    response = client.post("/api/auth/register", json={
        "name": "Another User", "email": "user@example.com", "password": "password123"
    })
    assert response.status_code == 409

def test_non_admin_cannot_create_event(client):
    register(client)
    response = client.post("/api/events", json=event_payload(), headers=login(client))
    assert response.status_code == 403

def test_admin_can_create_event_and_duplicate_code_rejected(client):
    headers = make_admin(client)
    first = client.post("/api/events", json=event_payload(), headers=headers)
    assert first.status_code == 201
    duplicate = client.post("/api/events", json=event_payload(), headers=headers)
    assert duplicate.status_code == 409

def test_booking_reduces_seats_and_cancel_restores_them(client):
    admin_headers = make_admin(client)
    event = client.post("/api/events", json=event_payload(), headers=admin_headers).json()
    register(client)
    user_headers = login(client)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers
    )
    assert booking.status_code == 201
    assert float(booking.json()["total_price"]) == 1000.0
    after_booking = client.get("/api/events").json()[0]
    assert after_booking["seats_available"] == 3

    cancelled = client.post(
        f"/api/bookings/{booking.json()['id']}/cancel", headers=user_headers
    )
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
    assert client.get("/api/events").json()[0]["seats_available"] == 5

def test_cannot_book_more_than_available(client):
    admin_headers = make_admin(client)
    event = client.post("/api/events", json=event_payload(seats=1), headers=admin_headers).json()
    register(client)
    response = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=login(client)
    )
    assert response.status_code == 409
    assert client.get("/api/events").json()[0]["seats_available"] == 1

def test_cannot_cancel_twice(client):
    admin_headers = make_admin(client)
    event = client.post("/api/events", json=event_payload(), headers=admin_headers).json()
    register(client)
    user_headers = login(client)
    booking = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user_headers
    ).json()
    url = f"/api/bookings/{booking['id']}/cancel"
    assert client.post(url, headers=user_headers).status_code == 200
    assert client.post(url, headers=user_headers).status_code == 409

def test_booking_requires_authentication(client):
    assert client.get("/api/bookings/me").status_code == 401

def test_cannot_book_past_event(client):
    admin_headers = make_admin(client)

    past_event = event_payload()
    past_event["starts_at"] = (
        datetime.utcnow() - timedelta(days=1)
    ).isoformat()

    event_response = client.post(
        "/api/events",
        json=past_event,
        headers=admin_headers,
    )

    assert event_response.status_code == 201

    event = event_response.json()

    register(client)
    user_headers = login(client)

    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )

    # Booking a past event must be rejected.
    assert booking.status_code == 400
    assert booking.json()["detail"] == "Past events cannot be booked"

    # Verify that no booking was created.
    my_bookings = client.get(
        "/api/bookings/me",
        headers=user_headers,
    )

    assert my_bookings.status_code == 200
    assert len(my_bookings.json()) == 0

    # Verify that the original seat count remains unchanged.
    all_events = client.get("/api/events?upcoming=false").json()

    saved_event = next(
        item for item in all_events
        if item["id"] == event["id"]
    )

    assert saved_event["seats_available"] == 5


def test_user_cannot_cancel_another_users_booking(client):
    # Create event as admin.
    admin_headers = make_admin(client)

    event_response = client.post(
        "/api/events",
        json=event_payload(seats=5),
        headers=admin_headers,
    )

    assert event_response.status_code == 201
    event = event_response.json()

    # Register User A.
    register(client, email="user_a@example.com")
    user_a_headers = login(client, email="user_a@example.com")

    # User A books 2 tickets.
    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_a_headers,
    )

    assert booking_response.status_code == 201
    booking = booking_response.json()

    # Register User B.
    register(client, email="user_b@example.com")
    user_b_headers = login(client, email="user_b@example.com")

    # User B attempts to cancel User A's booking.
    cancel_response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_b_headers,
    )

    assert cancel_response.status_code == 403

    # Verify available seats remain unchanged after the failed cancellation.
    events = client.get("/api/events").json()
    saved_event = next(
        item for item in events if item["id"] == event["id"]
    )

    assert saved_event["seats_available"] == 3

    # Verify User A's booking is still confirmed.
    user_a_bookings = client.get(
        "/api/bookings/me",
        headers=user_a_headers,
    )

    assert user_a_bookings.status_code == 200
    assert user_a_bookings.json()[0]["status"] == "confirmed"


def test_cannot_cancel_after_event_starts(client):
    admin_headers = make_admin(client)

    event_data = event_payload(seats=5)

    event_response = client.post(
        "/api/events",
        json=event_data,
        headers=admin_headers,
    )

    assert event_response.status_code == 201
    event = event_response.json()

    register(client)
    user_headers = login(client)

    booking_response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    )

    assert booking_response.status_code == 201
    booking = booking_response.json()

    # Move event start time into the past using the test database.
    from app.database import get_db
    from app.models.event import Event

    test_db_dependency = client.app.dependency_overrides[get_db]
    db_generator = test_db_dependency()
    db = next(db_generator)

    try:
        saved_event = db.get(Event, event["id"])
        saved_event.starts_at = datetime.utcnow() - timedelta(hours=1)
        db.commit()
    finally:
        try:
            next(db_generator)
        except StopIteration:
            pass

    # Cancellation should be rejected.
    cancel_response = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_headers,
    )

    assert cancel_response.status_code == 400

    # Booking must remain confirmed.
    my_bookings = client.get(
        "/api/bookings/me",
        headers=user_headers,
    )

    assert my_bookings.status_code == 200
    assert my_bookings.json()[0]["status"] == "confirmed"

    # Seats must not be restored.
    all_events = client.get("/api/events?upcoming=false").json()
    saved_event_response = next(
        item for item in all_events
        if item["id"] == event["id"]
    )

    assert saved_event_response["seats_available"] == 3

def test_cannot_book_zero_tickets(client):
    admin_headers = make_admin(client)
    event = client.post(
        "/api/events",
        json=event_payload(),
        headers=admin_headers,
    ).json()

    register(client)
    user_headers = login(client)

    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 0},
        headers=user_headers,
    )

    assert response.status_code == 422


def test_cannot_book_negative_tickets(client):
    admin_headers = make_admin(client)
    event = client.post(
        "/api/events",
        json=event_payload(),
        headers=admin_headers,
    ).json()

    register(client)
    user_headers = login(client)

    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": -1},
        headers=user_headers,
    )

    assert response.status_code == 422


def test_cannot_book_decimal_tickets(client):
    admin_headers = make_admin(client)
    event = client.post(
        "/api/events",
        json=event_payload(),
        headers=admin_headers,
    ).json()

    register(client)
    user_headers = login(client)

    response = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1.5},
        headers=user_headers,
    )

    assert response.status_code == 422