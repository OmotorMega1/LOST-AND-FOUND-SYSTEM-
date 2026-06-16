from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import csv
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="StellarStyle AI API")
api_router = APIRouter(prefix="/api")


# =====================================================
# Models
# =====================================================
Category = Literal["african", "global", "blend"]
StyleTag = Literal["Ankara", "Aso Ebi", "Kente", "Streetwear", "Luxury"]


class WaitlistEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: Optional[str] = None
    source: Optional[str] = "landing"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WaitlistCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    source: Optional[str] = "landing"


class WaitlistResponse(BaseModel):
    id: str
    email: EmailStr
    name: Optional[str] = None
    message: str


class Garment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: Category
    style_tag: StyleTag
    image_url: Optional[str] = None
    pattern: Optional[str] = "ankara"  # ankara | kente | dots
    bg_color: Optional[str] = "#C8852A"
    designer_name: Optional[str] = "StellarStyle Studio"
    try_on_count: int = 0
    status: Literal["active", "draft"] = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class GarmentCreate(BaseModel):
    name: str
    category: Category
    style_tag: StyleTag
    image_url: Optional[str] = None
    pattern: Optional[str] = "ankara"
    bg_color: Optional[str] = "#C8852A"
    designer_name: Optional[str] = "Designer"


class TryOnSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    garment_id: str
    garment_name: str
    garment_image: Optional[str] = None
    result_image: Optional[str] = None
    status: Literal["queued", "processing", "complete", "failed"] = "complete"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class TryOnCreate(BaseModel):
    garment_id: str


# =====================================================
# Helpers
# =====================================================
def doc_to_dict(model: BaseModel) -> dict:
    d = model.model_dump()
    for k, v in d.items():
        if isinstance(v, datetime):
            d[k] = v.isoformat()
    return d


def serialize_doc(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    for k in ("created_at", "timestamp"):
        if k in doc and isinstance(doc[k], str):
            try:
                doc[k] = datetime.fromisoformat(doc[k])
            except Exception:
                pass
    return doc


# =====================================================
# Routes
# =====================================================
@api_router.get("/")
async def root():
    return {"message": "StellarStyle AI API", "version": "1.0"}


# Waitlist
@api_router.post("/waitlist", response_model=WaitlistResponse)
async def join_waitlist(payload: WaitlistCreate):
    email_lower = payload.email.lower().strip()
    existing = await db.waitlist.find_one({"email": email_lower})
    if existing:
        return WaitlistResponse(
            id=existing["id"],
            email=existing["email"],
            name=existing.get("name"),
            message="You're already on the list. We'll be in touch soon.",
        )

    entry = WaitlistEntry(
        email=email_lower,
        name=payload.name,
        source=payload.source or "landing",
    )
    await db.waitlist.insert_one(doc_to_dict(entry))
    return WaitlistResponse(
        id=entry.id,
        email=entry.email,
        name=entry.name,
        message="You're on the list. Welcome to StellarStyle AI.",
    )


@api_router.get("/waitlist/count")
async def waitlist_count():
    count = await db.waitlist.count_documents({})
    return {"count": count}


# Admin: list all waitlist
@api_router.get("/admin/waitlist")
async def admin_list_waitlist(limit: int = 500):
    items = (
        await db.waitlist.find({}, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    )
    return {"items": items, "total": len(items)}


@api_router.get("/admin/waitlist/export")
async def admin_export_waitlist_csv():
    items = await db.waitlist.find({}, {"_id": 0}).sort("timestamp", -1).to_list(10000)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["id", "email", "name", "source", "timestamp"])
    for it in items:
        writer.writerow(
            [
                it.get("id", ""),
                it.get("email", ""),
                it.get("name", "") or "",
                it.get("source", "") or "",
                it.get("timestamp", "") or "",
            ]
        )
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=stellarstyle_waitlist.csv"
        },
    )


# Garments
@api_router.get("/garments")
async def list_garments(
    category: Optional[str] = None,
    style: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
):
    query: dict = {"status": "active"}
    if category and category != "all":
        query["category"] = category
    if style and style != "all":
        query["style_tag"] = style
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    items = await db.garments.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return {"items": items, "total": len(items)}


@api_router.get("/garments/{garment_id}")
async def get_garment(garment_id: str):
    g = await db.garments.find_one({"id": garment_id}, {"_id": 0})
    if not g:
        raise HTTPException(status_code=404, detail="Garment not found")
    return g


@api_router.post("/garments")
async def create_garment(payload: GarmentCreate):
    garment = Garment(**payload.model_dump())
    await db.garments.insert_one(doc_to_dict(garment))
    return doc_to_dict(garment)


# Try-on
@api_router.post("/tryon")
async def create_tryon(payload: TryOnCreate):
    g = await db.garments.find_one({"id": payload.garment_id}, {"_id": 0})
    if not g:
        raise HTTPException(status_code=404, detail="Garment not found")

    session = TryOnSession(
        garment_id=g["id"],
        garment_name=g["name"],
        garment_image=g.get("image_url"),
        result_image=g.get("image_url"),
        status="complete",
    )
    await db.tryon_sessions.insert_one(doc_to_dict(session))
    # Bump try-on count
    await db.garments.update_one({"id": g["id"]}, {"$inc": {"try_on_count": 1}})
    return doc_to_dict(session)


# Dashboard
@api_router.get("/dashboard/stats")
async def dashboard_stats():
    total_garments = await db.garments.count_documents({})
    total_tryons = await db.tryon_sessions.count_documents({})
    waitlist_total = await db.waitlist.count_documents({})

    # views this week (mock: derive from try-ons)
    views_week = total_tryons * 4 + 312

    # Top 5 garments by try_on_count
    top = await db.garments.find({}, {"_id": 0}).sort("try_on_count", -1).limit(5).to_list(5)

    # Recent activity (last 8 try-on sessions)
    recent_raw = await db.tryon_sessions.find({}, {"_id": 0}).sort("created_at", -1).limit(8).to_list(8)

    return {
        "total_tryons": total_tryons,
        "total_garments": total_garments,
        "waitlist_total": waitlist_total,
        "views_week": views_week,
        "top_garments": top,
        "recent_activity": recent_raw,
    }


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# =====================================================
# Seed data
# =====================================================
SEED_GARMENTS = [
    {
        "name": "Lagos Sunrise Wrap",
        "category": "african",
        "style_tag": "Ankara",
        "image_url": "https://images.unsplash.com/photo-1696962678565-bee84e6b9cb6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
        "pattern": "ankara",
        "bg_color": "#C8852A",
        "designer_name": "Adaeze Okonkwo",
    },
    {
        "name": "Accra Royal Kente",
        "category": "african",
        "style_tag": "Kente",
        "image_url": "https://images.unsplash.com/photo-1660695828374-4ff51ac9df5d?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
        "pattern": "kente",
        "bg_color": "#1A1A2E",
        "designer_name": "Kwame Mensah",
    },
    {
        "name": "Yoruba Aso Ebi Gala",
        "category": "african",
        "style_tag": "Aso Ebi",
        "image_url": None,
        "pattern": "ankara",
        "bg_color": "#E84545",
        "designer_name": "Folake Adebayo",
    },
    {
        "name": "Ife Heritage Gown",
        "category": "african",
        "style_tag": "Ankara",
        "image_url": "https://images.unsplash.com/photo-1713845784497-fe3d7ed176d8?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
        "pattern": "dots",
        "bg_color": "#C8852A",
        "designer_name": "House of Ife",
    },
    {
        "name": "Kumasi Statement Cloak",
        "category": "african",
        "style_tag": "Kente",
        "image_url": None,
        "pattern": "kente",
        "bg_color": "#C8852A",
        "designer_name": "Kwame Mensah",
    },
    {
        "name": "Owambe Aso Ebi Set",
        "category": "african",
        "style_tag": "Aso Ebi",
        "image_url": "https://images.unsplash.com/photo-1612659513025-fe37f67574d6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
        "pattern": "ankara",
        "bg_color": "#1A1A2E",
        "designer_name": "Folake Adebayo",
    },
    {
        "name": "Brooklyn Oversized Tee",
        "category": "global",
        "style_tag": "Streetwear",
        "image_url": None,
        "pattern": "dots",
        "bg_color": "#1A1A2E",
        "designer_name": "Studio Atlas",
    },
    {
        "name": "Milan Tailored Blazer",
        "category": "global",
        "style_tag": "Luxury",
        "image_url": None,
        "pattern": "kente",
        "bg_color": "#0A0A14",
        "designer_name": "Atelier Vega",
    },
    {
        "name": "Paris Silk Slip",
        "category": "global",
        "style_tag": "Luxury",
        "image_url": None,
        "pattern": "dots",
        "bg_color": "#E84545",
        "designer_name": "Atelier Vega",
    },
    {
        "name": "Tokyo Cargo Pants",
        "category": "global",
        "style_tag": "Streetwear",
        "image_url": None,
        "pattern": "ankara",
        "bg_color": "#C8852A",
        "designer_name": "Studio Atlas",
    },
    {
        "name": "CultureBlend Ankara Blazer",
        "category": "blend",
        "style_tag": "Ankara",
        "image_url": None,
        "pattern": "ankara",
        "bg_color": "#C8852A",
        "designer_name": "StellarStyle Studio",
    },
    {
        "name": "CultureBlend Kente Bomber",
        "category": "blend",
        "style_tag": "Kente",
        "image_url": None,
        "pattern": "kente",
        "bg_color": "#1A1A2E",
        "designer_name": "StellarStyle Studio",
    },
    {
        "name": "CultureBlend Aso Ebi Slip",
        "category": "blend",
        "style_tag": "Aso Ebi",
        "image_url": None,
        "pattern": "dots",
        "bg_color": "#E84545",
        "designer_name": "StellarStyle Studio",
    },
    {
        "name": "Nairobi Maxi Dress",
        "category": "african",
        "style_tag": "Ankara",
        "image_url": None,
        "pattern": "ankara",
        "bg_color": "#1A1A2E",
        "designer_name": "Adaeze Okonkwo",
    },
]


@app.on_event("startup")
async def seed_db():
    count = await db.garments.count_documents({})
    if count == 0:
        logger.info("Seeding garments collection...")
        docs = []
        for g in SEED_GARMENTS:
            garment = Garment(**g)
            docs.append(doc_to_dict(garment))
        if docs:
            await db.garments.insert_many(docs)
        logger.info(f"Seeded {len(docs)} garments.")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
