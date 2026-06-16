"""Backend API tests for StellarStyle AI new endpoints (garments, tryon, dashboard, admin)."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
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


# --- Garments list ---
def test_garments_list_returns_seeded(api):
    r = api.get(f"{BASE_URL}/api/garments")
    assert r.status_code == 200
    data = r.json()
    assert "items" in data and "total" in data
    assert isinstance(data["items"], list)
    assert data["total"] >= 12, f"Expected >=12 seeded garments, got {data['total']}"
    sample = data["items"][0]
    for key in ("id", "name", "category", "style_tag", "try_on_count", "status"):
        assert key in sample


def test_garments_filter_by_category_and_style(api):
    r = api.get(f"{BASE_URL}/api/garments", params={"category": "african", "style": "Ankara"})
    assert r.status_code == 200
    data = r.json()
    assert data["total"] >= 1
    for it in data["items"]:
        assert it["category"] == "african"
        assert it["style_tag"] == "Ankara"


def test_garments_search_case_insensitive(api):
    r = api.get(f"{BASE_URL}/api/garments", params={"search": "lagos"})
    assert r.status_code == 200
    data = r.json()
    assert data["total"] >= 1
    assert any("lagos" in it["name"].lower() for it in data["items"])


def test_garments_get_single_and_404(api):
    r = api.get(f"{BASE_URL}/api/garments")
    first = r.json()["items"][0]
    gid = first["id"]

    r2 = api.get(f"{BASE_URL}/api/garments/{gid}")
    assert r2.status_code == 200
    assert r2.json()["id"] == gid
    assert r2.json()["name"] == first["name"]

    r3 = api.get(f"{BASE_URL}/api/garments/{uuid.uuid4()}")
    assert r3.status_code == 404


# --- Garment create ---
def test_garments_create(api):
    payload = {
        "name": f"TEST_Garment_{uuid.uuid4().hex[:6]}",
        "category": "african",
        "style_tag": "Ankara",
        "designer_name": "TEST Designer",
    }
    r = api.post(f"{BASE_URL}/api/garments", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["name"] == payload["name"]
    assert data["category"] == "african"
    assert data["style_tag"] == "Ankara"
    assert "id" in data and isinstance(data["id"], str)

    # GET to verify persistence
    r2 = api.get(f"{BASE_URL}/api/garments/{data['id']}")
    assert r2.status_code == 200
    assert r2.json()["name"] == payload["name"]


# --- Try-on ---
def test_tryon_success_increments_count(api):
    # pick a seeded garment
    listing = api.get(f"{BASE_URL}/api/garments").json()["items"]
    g = listing[0]
    gid = g["id"]
    before = api.get(f"{BASE_URL}/api/garments/{gid}").json()["try_on_count"]

    r = api.post(f"{BASE_URL}/api/tryon", json={"garment_id": gid})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["status"] == "complete"
    assert data["garment_id"] == gid
    assert data["garment_name"] == g["name"]
    assert "id" in data

    after = api.get(f"{BASE_URL}/api/garments/{gid}").json()["try_on_count"]
    assert after == before + 1, f"try_on_count should increment: {before} -> {after}"


def test_tryon_bogus_garment_404(api):
    r = api.post(f"{BASE_URL}/api/tryon", json={"garment_id": str(uuid.uuid4())})
    assert r.status_code == 404


# --- Dashboard ---
def test_dashboard_stats_structure(api):
    r = api.get(f"{BASE_URL}/api/dashboard/stats")
    assert r.status_code == 200
    data = r.json()
    for key in ("total_tryons", "total_garments", "waitlist_total", "views_week", "top_garments", "recent_activity"):
        assert key in data, f"Missing key {key} in stats"
    assert isinstance(data["total_tryons"], int)
    assert isinstance(data["total_garments"], int)
    assert isinstance(data["waitlist_total"], int)
    assert isinstance(data["views_week"], int)
    assert isinstance(data["top_garments"], list)
    assert isinstance(data["recent_activity"], list)
    assert data["total_garments"] >= 12


# --- Admin waitlist ---
def test_admin_waitlist_sorted_desc(api):
    # ensure at least one entry exists
    email = f"TEST_admin_{uuid.uuid4().hex[:8]}@example.com"
    api.post(f"{BASE_URL}/api/waitlist", json={"email": email, "name": "Admin Test"})

    r = api.get(f"{BASE_URL}/api/admin/waitlist")
    assert r.status_code == 200
    data = r.json()
    assert "items" in data and "total" in data
    assert isinstance(data["items"], list)
    assert data["total"] >= 1
    # sorted descending by timestamp
    ts = [it.get("timestamp", "") for it in data["items"]]
    assert ts == sorted(ts, reverse=True)


def test_admin_waitlist_export_csv(api):
    r = api.get(f"{BASE_URL}/api/admin/waitlist/export")
    assert r.status_code == 200
    ct = r.headers.get("content-type", "")
    assert "text/csv" in ct, f"Wrong content-type: {ct}"
    cd = r.headers.get("content-disposition", "")
    assert "attachment" in cd and ".csv" in cd
    body = r.text
    # CSV header row
    first_line = body.splitlines()[0]
    for col in ("id", "email", "name", "source", "timestamp"):
        assert col in first_line
