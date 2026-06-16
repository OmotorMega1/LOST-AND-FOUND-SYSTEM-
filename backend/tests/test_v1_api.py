"""StellarStyle AI V1 backend tests — waitlist/admin removed."""
import io
import os
import time
import uuid
import pytest
import requests
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://stellarfit-try.preview.emergentagent.com").rstrip("/")
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "test_database")


# ------------- shared client + seeded designer session ------------- #
@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    return s


@pytest.fixture(scope="session")
def mongo_db():
    mc = MongoClient(MONGO_URL)
    return mc[DB_NAME]


@pytest.fixture(scope="session")
def designer_session(mongo_db):
    """Seed a designer user + session row directly in Mongo."""
    user_id = f"TEST_user_{uuid.uuid4().hex[:8]}"
    token = f"TEST_session_{uuid.uuid4().hex}"
    mongo_db.users.insert_one({
        "user_id": user_id,
        "email": f"TEST_{uuid.uuid4().hex[:6]}@example.com",
        "name": "Test Designer",
        "picture": "https://via.placeholder.com/150",
        "role": "designer",
        "tier": "free",
        "stripe_customer_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    mongo_db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    yield {"user_id": user_id, "token": token,
           "headers": {"Authorization": f"Bearer {token}"}}
    # cleanup
    mongo_db.users.delete_many({"user_id": user_id})
    mongo_db.user_sessions.delete_many({"session_token": token})
    mongo_db.payment_transactions.delete_many({"user_id": user_id})


# ================== REMOVED ENDPOINTS ================== #
class TestRemovedEndpoints:
    def test_waitlist_post_removed(self, client):
        r = client.post(f"{BASE_URL}/api/waitlist", json={"email": "x@y.com"})
        assert r.status_code == 404

    def test_admin_waitlist_removed(self, client):
        r = client.get(f"{BASE_URL}/api/admin/waitlist")
        assert r.status_code == 404

    def test_admin_login_removed(self, client):
        r = client.post(f"{BASE_URL}/api/admin/login", json={"email": "a", "password": "b"})
        assert r.status_code == 404


# ================== GARMENTS ================== #
class TestGarments:
    def test_list_returns_14_seeded(self, client):
        r = client.get(f"{BASE_URL}/api/garments")
        assert r.status_code == 200
        data = r.json()
        assert "items" in data and "total" in data
        # 14 seed items expected (allow >=14 in case main agent added test garments)
        assert data["total"] >= 14, f"Expected >=14 garments, got {data['total']}"
        for it in data["items"]:
            assert "id" in it and "name" in it and "category" in it
            assert "_id" not in it  # mongo _id must be excluded

    def test_get_unknown_garment_404(self, client):
        r = client.get(f"{BASE_URL}/api/garments/does-not-exist-{uuid.uuid4().hex}")
        assert r.status_code == 404

    def test_filter_by_style_ankara(self, client):
        r = client.get(f"{BASE_URL}/api/garments", params={"style": "Ankara"})
        assert r.status_code == 200
        items = r.json()["items"]
        assert len(items) >= 1
        for it in items:
            assert it["style_tag"] == "Ankara"

    def test_mine_without_auth_401(self, client):
        r = client.get(f"{BASE_URL}/api/garments", params={"mine": "true"})
        assert r.status_code == 401

    def test_mine_with_auth_200(self, client, designer_session):
        r = client.get(f"{BASE_URL}/api/garments",
                       params={"mine": "true"},
                       headers=designer_session["headers"])
        assert r.status_code == 200
        # new user has no garments yet
        assert r.json()["total"] == 0


# ================== AUTH ================== #
class TestAuth:
    def test_session_without_x_session_id_400(self, client):
        r = client.post(f"{BASE_URL}/api/auth/session")
        assert r.status_code == 400

    def test_me_without_cookie_401(self, client):
        r = client.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401

    def test_me_with_seeded_session_200(self, client, designer_session):
        r = client.get(f"{BASE_URL}/api/auth/me", headers=designer_session["headers"])
        assert r.status_code == 200
        body = r.json()
        assert body["user_id"] == designer_session["user_id"]
        assert "_id" not in body

    def test_logout_idempotent_without_session(self, client):
        r = client.post(f"{BASE_URL}/api/auth/logout")
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ================== BILLING ================== #
class TestBilling:
    def test_tiers_returns_3(self, client):
        r = client.get(f"{BASE_URL}/api/billing/tiers")
        assert r.status_code == 200
        tiers = r.json()["tiers"]
        assert set(tiers.keys()) == {"studio", "atelier", "house"}
        assert tiers["studio"]["price"] == 29.00
        assert tiers["atelier"]["price"] == 99.00
        assert tiers["house"]["price"] == 299.00

    def test_checkout_without_auth_401(self, client):
        r = client.post(f"{BASE_URL}/api/billing/checkout",
                        json={"package_id": "studio", "origin_url": BASE_URL})
        assert r.status_code == 401

    def test_checkout_with_auth_creates_stripe_session(self, client, designer_session, mongo_db):
        r = client.post(
            f"{BASE_URL}/api/billing/checkout",
            json={"package_id": "studio", "origin_url": BASE_URL},
            headers=designer_session["headers"],
        )
        assert r.status_code == 200, f"checkout failed: {r.status_code} {r.text}"
        body = r.json()
        assert "url" in body and "session_id" in body
        assert body["url"].startswith("https://")
        # verify a payment_transactions doc was created
        txn = mongo_db.payment_transactions.find_one({"session_id": body["session_id"]})
        assert txn is not None
        assert txn["status"] == "initiated"
        assert txn["user_id"] == designer_session["user_id"]
        assert txn["package_id"] == "studio"
        assert txn["amount"] == 29.00


# ================== TRY-ON (Nano Banana real call) ================== #
def _tiny_jpeg_bytes() -> bytes:
    """A 1x1 valid JPEG to upload as 'photo'."""
    # Minimal JPEG (~125 bytes)
    return bytes.fromhex(
        "ffd8ffe000104a46494600010100000100010000ffdb004300080606070605080707"
        "07090908"
        + "0a" * 120
        + "ffd9"
    )


class TestTryOn:
    def test_tryon_with_valid_garment_returns_complete(self, client, mongo_db):
        # pick a garment that has an image_url (so AI can run)
        g = mongo_db.garments.find_one({"image_url": {"$ne": None}}, {"_id": 0})
        assert g is not None
        files = {"photo": ("me.jpg", io.BytesIO(_tiny_jpeg_bytes()), "image/jpeg")}
        data = {"garment_id": g["id"]}
        prev_count = g.get("try_on_count", 0)
        r = client.post(f"{BASE_URL}/api/tryon", files=files, data=data, timeout=60)
        assert r.status_code == 200, f"tryon failed: {r.status_code} {r.text[:200]}"
        body = r.json()
        assert body["status"] == "complete"
        assert body["garment_id"] == g["id"]
        # result_image must be populated (either data URL or remote URL fallback)
        assert body.get("result_image"), "result_image should be populated"
        # try_on_count incremented
        new_g = mongo_db.garments.find_one({"id": g["id"]}, {"_id": 0})
        assert new_g["try_on_count"] == prev_count + 1


# ================== DASHBOARD STATS ================== #
class TestDashboardStats:
    def test_anonymous_global_stats(self, client):
        r = client.get(f"{BASE_URL}/api/dashboard/stats")
        assert r.status_code == 200
        body = r.json()
        for k in ("total_tryons", "total_garments", "total_users", "views_week", "top_garments", "recent_activity"):
            assert k in body
        assert body["total_garments"] >= 14
        assert body["tier"] == "free"

    def test_authed_scoped_stats(self, client, designer_session):
        r = client.get(f"{BASE_URL}/api/dashboard/stats", headers=designer_session["headers"])
        assert r.status_code == 200
        body = r.json()
        # scoped to user → 0 garments / 0 try-ons for fresh user
        assert body["total_garments"] == 0
