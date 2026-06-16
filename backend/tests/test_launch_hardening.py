"""StellarStyle AI — Launch hardening backend tests.
Covers rate-limiting (anon IP + tier quotas), My Looks CRUD, garment edit/delete,
Stripe webhook signature, dashboard quota stats, mongo indexes, billing tiers."""
import io
import os
import uuid
import pytest
import requests
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

BASE_URL = os.environ.get(
    "REACT_APP_BACKEND_URL", "https://stellarfit-try.preview.emergentagent.com"
).rstrip("/")
API = f"{BASE_URL}/api"
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "test_database")


# ---------------- Fixtures ----------------
@pytest.fixture(scope="session")
def mongo_db():
    return MongoClient(MONGO_URL)[DB_NAME]


def _make_session(mongo_db, tier="free"):
    user_id = f"TEST_user_{uuid.uuid4().hex[:8]}"
    token = f"TEST_session_{uuid.uuid4().hex}"
    mongo_db.users.insert_one({
        "user_id": user_id,
        "email": f"TEST_{uuid.uuid4().hex[:6]}@example.com",
        "name": "Test Designer",
        "picture": "https://via.placeholder.com/150",
        "role": "designer",
        "tier": tier,
        "stripe_customer_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    mongo_db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return user_id, token, {"Authorization": f"Bearer {token}"}


def _cleanup_user(mongo_db, user_id, token):
    mongo_db.users.delete_many({"user_id": user_id})
    mongo_db.user_sessions.delete_many({"session_token": token})
    mongo_db.tryon_sessions.delete_many({"user_id": user_id})
    mongo_db.garments.delete_many({"owner_user_id": user_id})


@pytest.fixture
def free_user(mongo_db):
    uid, tok, hdr = _make_session(mongo_db, tier="free")
    yield {"user_id": uid, "token": tok, "headers": hdr}
    _cleanup_user(mongo_db, uid, tok)


@pytest.fixture
def house_user(mongo_db):
    uid, tok, hdr = _make_session(mongo_db, tier="house")
    yield {"user_id": uid, "token": tok, "headers": hdr}
    _cleanup_user(mongo_db, uid, tok)


def _seed_tryons(mongo_db, user_id=None, ip=None, count=1, status="complete"):
    """Insert tryon_sessions rows directly to bypass slow AI calls."""
    docs = []
    now = datetime.now(timezone.utc)
    for i in range(count):
        docs.append({
            "id": str(uuid.uuid4()),
            "garment_id": "seed-garment",
            "garment_name": "Seed Garment",
            "garment_image": None,
            "result_image": "https://example.com/result.png",
            "status": status,
            "error": None,
            "user_id": user_id,
            "ip_address": ip,
            "created_at": now.isoformat(),
        })
    mongo_db.tryon_sessions.insert_many(docs)
    return [d["id"] for d in docs]


def _tiny_png_bytes():
    # 1x1 transparent PNG
    import base64
    b64 = (
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
    )
    return base64.b64decode(b64)


def _any_garment_id():
    r = requests.get(f"{API}/garments?limit=1", timeout=15)
    r.raise_for_status()
    items = r.json()["items"]
    assert items, "No seed garments available"
    return items[0]["id"]


# ============== /api/me/tryons auth + listing ==============
class TestMyLooks:
    def test_get_my_tryons_requires_auth(self):
        r = requests.get(f"{API}/me/tryons", timeout=15)
        assert r.status_code == 401

    def test_get_my_tryons_returns_only_own(self, mongo_db, free_user):
        # seed 3 looks for this user, 2 for a different user
        _seed_tryons(mongo_db, user_id=free_user["user_id"], count=3)
        other_uid = f"TEST_other_{uuid.uuid4().hex[:6]}"
        _seed_tryons(mongo_db, user_id=other_uid, count=2)
        try:
            r = requests.get(f"{API}/me/tryons",
                             headers=free_user["headers"], timeout=15)
            assert r.status_code == 200
            data = r.json()
            assert "items" in data
            for item in data["items"]:
                assert item["user_id"] == free_user["user_id"]
            assert len([i for i in data["items"]
                        if i["user_id"] == free_user["user_id"]]) >= 3
        finally:
            mongo_db.tryon_sessions.delete_many({"user_id": other_uid})

    def test_delete_my_tryon_requires_auth(self):
        r = requests.delete(f"{API}/me/tryons/some-id", timeout=15)
        assert r.status_code == 401

    def test_delete_others_tryon_returns_404(self, mongo_db, free_user):
        other_uid = f"TEST_other_{uuid.uuid4().hex[:6]}"
        ids = _seed_tryons(mongo_db, user_id=other_uid, count=1)
        try:
            r = requests.delete(f"{API}/me/tryons/{ids[0]}",
                                headers=free_user["headers"], timeout=15)
            assert r.status_code == 404
        finally:
            mongo_db.tryon_sessions.delete_many({"user_id": other_uid})

    def test_delete_own_tryon_succeeds_and_removed(self, mongo_db, free_user):
        ids = _seed_tryons(mongo_db, user_id=free_user["user_id"], count=1)
        r = requests.delete(f"{API}/me/tryons/{ids[0]}",
                            headers=free_user["headers"], timeout=15)
        assert r.status_code == 200, r.text
        # verify removed
        r2 = requests.get(f"{API}/me/tryons",
                          headers=free_user["headers"], timeout=15)
        assert r2.status_code == 200
        assert ids[0] not in [i["id"] for i in r2.json()["items"]]


# ============== Garment edit/delete owner-only ==============
class TestGarmentOwnerOps:
    def _create_garment(self, headers):
        payload = {
            "name": f"TEST Garment {uuid.uuid4().hex[:6]}",
            "category": "african",
            "style_tag": "Ankara",
        }
        r = requests.post(f"{API}/garments", json=payload,
                          headers=headers, timeout=15)
        assert r.status_code == 200, r.text
        return r.json()

    def test_put_garment_requires_auth(self):
        r = requests.put(f"{API}/garments/some-id",
                         json={"name": "x"}, timeout=15)
        assert r.status_code == 401

    def test_put_unknown_garment_returns_404(self, free_user):
        r = requests.put(f"{API}/garments/nonexistent-{uuid.uuid4().hex}",
                         json={"name": "x"},
                         headers=free_user["headers"], timeout=15)
        assert r.status_code == 404

    def test_put_not_owner_returns_403(self, mongo_db, free_user):
        # create a garment with a different owner
        other_uid = f"TEST_other_{uuid.uuid4().hex[:6]}"
        gid = str(uuid.uuid4())
        mongo_db.garments.insert_one({
            "id": gid, "name": "Other Owner Garment",
            "category": "african", "style_tag": "Ankara",
            "owner_user_id": other_uid, "status": "active",
            "try_on_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        try:
            r = requests.put(f"{API}/garments/{gid}",
                             json={"name": "hacked"},
                             headers=free_user["headers"], timeout=15)
            assert r.status_code == 403
        finally:
            mongo_db.garments.delete_one({"id": gid})

    def test_put_owner_persists(self, free_user):
        g = self._create_garment(free_user["headers"])
        new_name = f"TEST Renamed {uuid.uuid4().hex[:4]}"
        r = requests.put(f"{API}/garments/{g['id']}",
                         json={"name": new_name, "style_tag": "Kente"},
                         headers=free_user["headers"], timeout=15)
        assert r.status_code == 200, r.text
        assert r.json()["name"] == new_name
        # verify GET reflects update
        r2 = requests.get(f"{API}/garments/{g['id']}", timeout=15)
        assert r2.json()["name"] == new_name
        assert r2.json()["style_tag"] == "Kente"

    def test_delete_garment_requires_auth(self):
        r = requests.delete(f"{API}/garments/some-id", timeout=15)
        assert r.status_code == 401

    def test_delete_not_owner_403(self, mongo_db, free_user):
        other_uid = f"TEST_other_{uuid.uuid4().hex[:6]}"
        gid = str(uuid.uuid4())
        mongo_db.garments.insert_one({
            "id": gid, "name": "X", "category": "african",
            "style_tag": "Ankara", "owner_user_id": other_uid,
            "status": "active", "try_on_count": 0,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        try:
            r = requests.delete(f"{API}/garments/{gid}",
                                headers=free_user["headers"], timeout=15)
            assert r.status_code == 403
        finally:
            mongo_db.garments.delete_one({"id": gid})

    def test_delete_owner_removes_doc(self, free_user):
        g = self._create_garment(free_user["headers"])
        r = requests.delete(f"{API}/garments/{g['id']}",
                            headers=free_user["headers"], timeout=15)
        assert r.status_code == 200
        # confirm removed
        r2 = requests.get(f"{API}/garments/{g['id']}", timeout=15)
        assert r2.status_code == 404


# ============== Tryon rate limiting ==============
class TestTryonRateLimit:
    def test_free_tier_21st_returns_429(self, mongo_db, free_user):
        # Seed 20 monthly tryon docs so the next call hits the cap
        _seed_tryons(mongo_db, user_id=free_user["user_id"], count=20)
        gid = _any_garment_id()
        files = {"photo": ("p.png", _tiny_png_bytes(), "image/png")}
        data = {"garment_id": gid}
        r = requests.post(f"{API}/tryon", files=files, data=data,
                          headers=free_user["headers"], timeout=30)
        assert r.status_code == 429, r.text
        detail = r.json().get("detail", {})
        msg = detail.get("message", "") if isinstance(detail, dict) else str(detail)
        assert "limit reached" in msg.lower()

    def test_house_tier_no_limit(self, mongo_db, house_user):
        # Seed 25 tryons to exceed free's 20 limit; house must still pass.
        _seed_tryons(mongo_db, user_id=house_user["user_id"], count=25)
        gid = _any_garment_id()
        files = {"photo": ("p.png", _tiny_png_bytes(), "image/png")}
        data = {"garment_id": gid}
        # Use stream=True to abort the body quickly; we only need status code.
        # But Nano Banana might be slow; bump timeout.
        r = requests.post(f"{API}/tryon", files=files, data=data,
                          headers=house_user["headers"], timeout=120)
        # Should NOT be 429. Should be 200.
        assert r.status_code != 429, f"House tier was rate-limited: {r.text}"
        assert r.status_code == 200, r.text


# ============== Stripe webhook signature ==============
class TestStripeWebhook:
    def test_webhook_without_signature_returns_400(self):
        r = requests.post(f"{API}/webhook/stripe",
                          data=b'{"type":"customer.subscription.deleted"}',
                          headers={"Content-Type": "application/json"},
                          timeout=15)
        # signature verification must reject -> 400
        assert r.status_code == 400, r.text

    def test_webhook_with_invalid_signature_returns_400(self):
        r = requests.post(f"{API}/webhook/stripe",
                          data=b'{"type":"checkout.session.completed"}',
                          headers={"Content-Type": "application/json",
                                   "Stripe-Signature": "t=123,v1=invalid"},
                          timeout=15)
        assert r.status_code == 400


# ============== Dashboard stats quota fields ==============
class TestDashboardStats:
    def test_authed_has_quota_fields(self, mongo_db, free_user):
        # seed 3 monthly tryons so used count is meaningful
        _seed_tryons(mongo_db, user_id=free_user["user_id"], count=3)
        r = requests.get(f"{API}/dashboard/stats",
                         headers=free_user["headers"], timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert "tryons_this_month" in body
        assert "tryons_quota" in body
        assert body["tryons_quota"] == 20  # free tier
        assert body["tryons_this_month"] >= 3
        assert "views_week" not in body

    def test_anonymous_no_quota_fields(self):
        r = requests.get(f"{API}/dashboard/stats", timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert "tryons_this_month" not in body
        assert "tryons_quota" not in body
        assert "views_week" not in body

    def test_house_tier_quota_is_null(self, mongo_db, house_user):
        r = requests.get(f"{API}/dashboard/stats",
                         headers=house_user["headers"], timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert body["tryons_quota"] is None


# ============== Billing tiers contains new quotas ==============
class TestBillingTiers:
    def test_tier_features_have_quotas(self):
        r = requests.get(f"{API}/billing/tiers", timeout=15)
        assert r.status_code == 200
        tiers = r.json()["tiers"]
        assert "500 try-ons" in " ".join(tiers["studio"]["features"])
        assert "5,000 try-ons" in " ".join(tiers["atelier"]["features"])
        assert "Unlimited try-ons" in " ".join(tiers["house"]["features"])


# ============== Mongo indexes ==============
class TestMongoIndexes:
    def test_required_indexes_exist(self, mongo_db):
        names = lambda c: {i["name"] for i in mongo_db[c].list_indexes()}
        assert "email_unique" in names("users")
        assert "session_token_idx" in names("user_sessions")
        tn = names("tryon_sessions")
        assert "tryon_user" in tn
        assert "tryon_ip_time" in tn
        assert "tryon_created" in tn
        gn = names("garments")
        assert "garment_owner" in gn
        assert "garment_category" in gn
        assert "garment_style" in gn


# ============== Old admin endpoints still removed ==============
class TestOldEndpointsRemoved:
    def test_admin_login_404(self):
        r = requests.post(f"{API}/admin/login",
                          json={"email": "a", "password": "b"}, timeout=15)
        assert r.status_code == 404

    def test_waitlist_post_404(self):
        r = requests.post(f"{API}/waitlist",
                          json={"email": "x@y.z"}, timeout=15)
        assert r.status_code == 404
