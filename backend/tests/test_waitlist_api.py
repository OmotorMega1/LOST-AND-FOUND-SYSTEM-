"""Backend API tests for StellarStyle AI waitlist endpoints."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    # fall back to frontend .env if process env missing
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip()
                break

BASE_URL = BASE_URL.rstrip("/")


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- Root endpoint ---
def test_root_returns_stellarstyle_message(api):
    r = api.get(f"{BASE_URL}/api/")
    assert r.status_code == 200
    data = r.json()
    assert "message" in data
    assert "StellarStyle" in data["message"]


# --- Waitlist count endpoint ---
def test_waitlist_count_returns_numeric(api):
    r = api.get(f"{BASE_URL}/api/waitlist/count")
    assert r.status_code == 200
    data = r.json()
    assert "count" in data
    assert isinstance(data["count"], int)
    assert data["count"] >= 0


# --- Waitlist creation ---
def test_waitlist_post_valid_email(api):
    unique_email = f"TEST_{uuid.uuid4().hex[:8]}@example.com"
    payload = {"email": unique_email, "name": "Test User"}
    r = api.post(f"{BASE_URL}/api/waitlist", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
    assert data["email"].lower() == unique_email.lower()
    assert data["name"] == "Test User"
    assert "message" in data
    assert "StellarStyle" in data["message"] or "welcome" in data["message"].lower()


# --- Waitlist duplicate handling ---
def test_waitlist_duplicate_email_does_not_create(api):
    email = f"TEST_dup_{uuid.uuid4().hex[:8]}@example.com"
    payload = {"email": email, "name": "Dup User"}

    r1 = api.post(f"{BASE_URL}/api/waitlist", json=payload)
    assert r1.status_code == 200
    first_id = r1.json()["id"]

    # Count before second submission
    count_before = api.get(f"{BASE_URL}/api/waitlist/count").json()["count"]

    r2 = api.post(f"{BASE_URL}/api/waitlist", json=payload)
    assert r2.status_code == 200
    data2 = r2.json()
    assert data2["id"] == first_id, "Duplicate email should return same id"
    assert "already" in data2["message"].lower()

    count_after = api.get(f"{BASE_URL}/api/waitlist/count").json()["count"]
    assert count_after == count_before, "Count should not increase on duplicate"


# --- Waitlist invalid email returns 422 ---
def test_waitlist_invalid_email_returns_422(api):
    r = api.post(f"{BASE_URL}/api/waitlist", json={"email": "not-an-email", "name": "Bad"})
    assert r.status_code == 422


def test_waitlist_missing_email_returns_422(api):
    r = api.post(f"{BASE_URL}/api/waitlist", json={"name": "NoEmail"})
    assert r.status_code == 422


# --- Case insensitivity ---
def test_waitlist_email_case_insensitive_dedup(api):
    base = f"TEST_case_{uuid.uuid4().hex[:8]}"
    email_lower = f"{base}@example.com"
    email_upper = f"{base.upper()}@EXAMPLE.COM"

    r1 = api.post(f"{BASE_URL}/api/waitlist", json={"email": email_lower})
    assert r1.status_code == 200
    id1 = r1.json()["id"]

    r2 = api.post(f"{BASE_URL}/api/waitlist", json={"email": email_upper})
    assert r2.status_code == 200
    assert r2.json()["id"] == id1
    assert "already" in r2.json()["message"].lower()
