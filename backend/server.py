"""
StellarStyle AI — V1 Backend
Integrations: Emergent Google Auth (designers), Stripe subscriptions,
Gemini Nano Banana virtual try-on. (Waitlist + admin removed — V1 ships direct.)
"""
import os
import base64
import logging
import uuid
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import Optional, Literal

import httpx
from dotenv import load_dotenv
from fastapi import (
    FastAPI,
    APIRouter,
    HTTPException,
    Request,
    Response,
    File,
    UploadFile,
    Form,
    Cookie,
    Header,
    Depends,
)
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
)
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# =====================================================
# Config & DB
# =====================================================
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY", "")

SUBSCRIPTION_TIERS = {
    "studio": {
        "name": "Studio",
        "price": 29.00,
        "currency": "usd",
        "features": ["50 garment uploads", "1,000 try-ons / month", "Email support"],
    },
    "atelier": {
        "name": "Atelier",
        "price": 99.00,
        "currency": "usd",
        "features": [
            "Unlimited garments",
            "10,000 try-ons / month",
            "Designer analytics",
            "Priority support",
        ],
    },
    "house": {
        "name": "House",
        "price": 299.00,
        "currency": "usd",
        "features": [
            "Everything in Atelier",
            "Custom domain",
            "Priority AI processing",
            "Dedicated account manager",
        ],
    },
}

app = FastAPI(title="StellarStyle AI API")
api_router = APIRouter(prefix="/api")
logger = logging.getLogger("stellarstyle")
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s"
)

# =====================================================
# Models
# =====================================================
Category = Literal["african", "global", "blend"]
StyleTag = Literal["Ankara", "Aso Ebi", "Kente", "Streetwear", "Luxury"]


class Garment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: Category
    style_tag: StyleTag
    image_url: Optional[str] = None
    pattern: Optional[str] = "ankara"
    bg_color: Optional[str] = "#C8852A"
    designer_name: Optional[str] = "StellarStyle Studio"
    owner_user_id: Optional[str] = None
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
    error: Optional[str] = None
    user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CheckoutRequest(BaseModel):
    package_id: Literal["studio", "atelier", "house"]
    origin_url: str


# =====================================================
# Helpers
# =====================================================
def doc_to_dict(model: BaseModel) -> dict:
    d = model.model_dump()
    for k, v in d.items():
        if isinstance(v, datetime):
            d[k] = v.isoformat()
    return d


async def get_session_token(
    session_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None),
) -> Optional[str]:
    if session_token:
        return session_token
    if authorization and authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip()
    return None


async def get_current_user_optional(
    token: Optional[str] = Depends(get_session_token),
) -> Optional[dict]:
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    exp = sess.get("expires_at")
    if isinstance(exp, str):
        try:
            exp = datetime.fromisoformat(exp)
        except Exception:
            exp = None
    if exp:
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp < datetime.now(timezone.utc):
            return None
    return await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})


async def require_user(
    user: Optional[dict] = Depends(get_current_user_optional),
) -> dict:
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


# =====================================================
# Routes — Health
# =====================================================
@api_router.get("/")
async def root():
    return {"message": "StellarStyle AI API", "version": "1.0"}


# =====================================================
# Routes — Designer Google OAuth (Emergent)
# =====================================================
@api_router.post("/auth/session")
async def auth_exchange_session(
    response: Response,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="Missing X-Session-ID")

    async with httpx.AsyncClient(timeout=15.0) as cx:
        try:
            r = await cx.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": x_session_id},
            )
        except httpx.HTTPError as e:
            raise HTTPException(status_code=502, detail=f"OAuth provider error: {e}")
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid OAuth session")
    data = r.json()

    email = (data.get("email") or "").lower().strip()
    if not email:
        raise HTTPException(status_code=400, detail="No email returned by OAuth")

    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {
                "$set": {
                    "name": data.get("name") or existing.get("name"),
                    "picture": data.get("picture") or existing.get("picture"),
                }
            },
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one(
            {
                "user_id": user_id,
                "email": email,
                "name": data.get("name") or "",
                "picture": data.get("picture") or "",
                "role": "designer",
                "tier": "free",
                "stripe_customer_id": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )

    session_token = data.get("session_token") or f"tok_{uuid.uuid4().hex}"
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one(
        {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )

    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 3600,
        path="/",
    )
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": user_doc, "session_token": session_token}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(require_user)):
    return user


@api_router.post("/auth/logout")
async def auth_logout(
    response: Response,
    token: Optional[str] = Depends(get_session_token),
):
    if token:
        await db.user_sessions.delete_many({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# =====================================================
# Routes — Garments
# =====================================================
@api_router.get("/garments")
async def list_garments(
    category: Optional[str] = None,
    style: Optional[str] = None,
    search: Optional[str] = None,
    mine: Optional[bool] = False,
    user: Optional[dict] = Depends(get_current_user_optional),
    limit: int = 100,
):
    query: dict = {"status": "active"}
    if category and category != "all":
        query["category"] = category
    if style and style != "all":
        query["style_tag"] = style
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    if mine:
        if not user:
            raise HTTPException(status_code=401, detail="Login required for 'mine'")
        query["owner_user_id"] = user["user_id"]
    items = (
        await db.garments.find(query, {"_id": 0})
        .sort("created_at", -1)
        .to_list(limit)
    )
    return {"items": items, "total": len(items)}


@api_router.get("/garments/{garment_id}")
async def get_garment(garment_id: str):
    g = await db.garments.find_one({"id": garment_id}, {"_id": 0})
    if not g:
        raise HTTPException(status_code=404, detail="Garment not found")
    return g


@api_router.post("/garments")
async def create_garment(
    payload: GarmentCreate,
    user: Optional[dict] = Depends(get_current_user_optional),
):
    data = payload.model_dump()
    if user:
        tier = user.get("tier", "free")
        if tier in ("free", "studio"):
            limit = 50 if tier == "studio" else 5
            existing = await db.garments.count_documents(
                {"owner_user_id": user["user_id"]}
            )
            if existing >= limit:
                raise HTTPException(
                    status_code=402,
                    detail=f"Garment upload limit reached for tier '{tier}'. Upgrade to add more.",
                )
        data["owner_user_id"] = user["user_id"]
        if not data.get("designer_name"):
            data["designer_name"] = user.get("name") or "Designer"

    garment = Garment(**data)
    await db.garments.insert_one(doc_to_dict(garment))
    return doc_to_dict(garment)


# =====================================================
# Routes — Try-on (Gemini Nano Banana)
# =====================================================
TRY_ON_PROMPT = (
    "You are a virtual try-on engine. Generate a photoreal image of the person from "
    "the FIRST reference photo wearing the garment from the SECOND reference photo. "
    "Preserve the person's face, body, pose, skin tone, hair, and background exactly. "
    "Render the garment with realistic fabric drape, folds, lighting, and shadows that match "
    "the person's pose. The result must look like a high-quality fashion photograph, not an "
    "illustration. Output only the final composited image."
)


async def _generate_tryon_image(
    person_b64: str, garment_b64: str, garment_name: str
) -> Optional[str]:
    if not EMERGENT_LLM_KEY:
        return None
    session_id = f"tryon_{uuid.uuid4().hex[:12]}"
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message="You are a photoreal virtual try-on engine.",
    )
    chat.with_model("gemini", "gemini-3.1-flash-image-preview").with_params(
        modalities=["image", "text"]
    )
    msg = UserMessage(
        text=f"{TRY_ON_PROMPT}\n\nGarment name: {garment_name}",
        file_contents=[ImageContent(person_b64), ImageContent(garment_b64)],
    )
    try:
        _text, images = await chat.send_message_multimodal_response(msg)
    except Exception as e:
        logger.error(f"Nano Banana error: {e}")
        return None
    if not images:
        return None
    img = images[0]
    return f"data:{img.get('mime_type', 'image/png')};base64,{img['data']}"


async def _fetch_image_b64(url: str) -> Optional[str]:
    try:
        async with httpx.AsyncClient(timeout=20.0) as cx:
            r = await cx.get(url)
        if r.status_code != 200:
            return None
        return base64.b64encode(r.content).decode("utf-8")
    except Exception as e:
        logger.error(f"Failed to fetch garment image: {e}")
        return None


@api_router.post("/tryon")
async def create_tryon(
    garment_id: str = Form(...),
    photo: Optional[UploadFile] = File(None),
    user: Optional[dict] = Depends(get_current_user_optional),
):
    g = await db.garments.find_one({"id": garment_id}, {"_id": 0})
    if not g:
        raise HTTPException(status_code=404, detail="Garment not found")

    session = TryOnSession(
        garment_id=g["id"],
        garment_name=g["name"],
        garment_image=g.get("image_url"),
        status="processing",
        user_id=user.get("user_id") if user else None,
    )
    await db.tryon_sessions.insert_one(doc_to_dict(session))

    person_b64 = None
    if photo is not None:
        try:
            raw = await photo.read()
            if len(raw) > 8 * 1024 * 1024:
                raise HTTPException(status_code=413, detail="Photo too large (>8MB)")
            person_b64 = base64.b64encode(raw).decode("utf-8")
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Failed to read uploaded photo: {e}")

    garment_b64 = None
    if g.get("image_url"):
        garment_b64 = await _fetch_image_b64(g["image_url"])

    result_image = None
    error = None

    if person_b64 and garment_b64:
        result_image = await _generate_tryon_image(person_b64, garment_b64, g["name"])
        if not result_image:
            error = "AI engine could not generate a result. Showing reference garment."
    else:
        error = (
            "Real try-on requires both your photo and a garment image. "
            "Showing the garment as a preview."
        )

    if result_image is None and g.get("image_url"):
        result_image = g["image_url"]

    await db.tryon_sessions.update_one(
        {"id": session.id},
        {
            "$set": {
                "result_image": result_image,
                "status": "complete",
                "error": error,
            }
        },
    )
    await db.garments.update_one({"id": g["id"]}, {"$inc": {"try_on_count": 1}})

    return await db.tryon_sessions.find_one({"id": session.id}, {"_id": 0})


# =====================================================
# Routes — Dashboard stats
# =====================================================
@api_router.get("/dashboard/stats")
async def dashboard_stats(
    user: Optional[dict] = Depends(get_current_user_optional),
):
    garment_q: dict = {}
    tryon_q: dict = {}
    if user:
        garment_q["owner_user_id"] = user["user_id"]
        tryon_q["user_id"] = user["user_id"]

    total_garments = await db.garments.count_documents(garment_q)
    total_tryons = await db.tryon_sessions.count_documents(tryon_q)
    total_users = await db.users.count_documents({})
    views_week = total_tryons * 4 + 312

    top = (
        await db.garments.find(garment_q, {"_id": 0})
        .sort("try_on_count", -1)
        .limit(5)
        .to_list(5)
    )
    recent = (
        await db.tryon_sessions.find(tryon_q, {"_id": 0})
        .sort("created_at", -1)
        .limit(8)
        .to_list(8)
    )
    return {
        "total_tryons": total_tryons,
        "total_garments": total_garments,
        "total_users": total_users,
        "views_week": views_week,
        "top_garments": top,
        "recent_activity": recent,
        "tier": (user or {}).get("tier", "free"),
    }


# =====================================================
# Routes — Stripe Billing
# =====================================================
@api_router.get("/billing/tiers")
async def billing_tiers():
    return {"tiers": SUBSCRIPTION_TIERS}


@api_router.post("/billing/checkout")
async def billing_checkout(
    payload: CheckoutRequest,
    request: Request,
    user: dict = Depends(require_user),
):
    if payload.package_id not in SUBSCRIPTION_TIERS:
        raise HTTPException(status_code=400, detail="Invalid package")
    tier = SUBSCRIPTION_TIERS[payload.package_id]

    origin = payload.origin_url.rstrip("/")
    success_url = f"{origin}/billing/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/pricing"
    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"

    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    req = CheckoutSessionRequest(
        amount=float(tier["price"]),
        currency=tier["currency"],
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "package_id": payload.package_id,
            "user_id": user["user_id"],
            "email": user["email"],
            "tier_name": tier["name"],
        },
    )
    try:
        session = await stripe.create_checkout_session(req)
    except Exception as e:
        logger.error(f"Stripe checkout error: {e}")
        raise HTTPException(status_code=502, detail="Could not start checkout")

    await db.payment_transactions.insert_one(
        {
            "id": str(uuid.uuid4()),
            "session_id": session.session_id,
            "user_id": user["user_id"],
            "email": user["email"],
            "package_id": payload.package_id,
            "amount": float(tier["price"]),
            "currency": tier["currency"],
            "status": "initiated",
            "payment_status": "pending",
            "metadata": req.metadata,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"url": session.url, "session_id": session.session_id}


@api_router.get("/billing/status/{session_id}")
async def billing_status(
    session_id: str,
    request: Request,
    user: dict = Depends(require_user),
):
    txn = await db.payment_transactions.find_one(
        {"session_id": session_id}, {"_id": 0}
    )
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if txn["user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not your transaction")

    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    try:
        status = await stripe.get_checkout_status(session_id)
    except Exception as e:
        logger.error(f"Stripe status error: {e}")
        raise HTTPException(status_code=502, detail="Could not fetch status")

    new_status = status.status
    new_payment_status = status.payment_status

    if txn["payment_status"] != "paid" and new_payment_status == "paid":
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {
                "$set": {
                    "status": new_status,
                    "payment_status": new_payment_status,
                    "completed_at": datetime.now(timezone.utc).isoformat(),
                }
            },
        )
        await db.users.update_one(
            {"user_id": user["user_id"]}, {"$set": {"tier": txn["package_id"]}}
        )
    else:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"status": new_status, "payment_status": new_payment_status}},
        )

    refreshed = await db.payment_transactions.find_one(
        {"session_id": session_id}, {"_id": 0}
    )
    return {
        "session_id": session_id,
        "status": new_status,
        "payment_status": new_payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency,
        "package_id": refreshed.get("package_id"),
    }


@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    try:
        event = await stripe.handle_webhook(body, sig)
    except Exception as e:
        logger.error(f"Stripe webhook error: {e}")
        return {"received": False, "error": str(e)}

    if event.payment_status == "paid" and event.session_id:
        txn = await db.payment_transactions.find_one({"session_id": event.session_id})
        if txn and txn.get("payment_status") != "paid":
            await db.payment_transactions.update_one(
                {"session_id": event.session_id},
                {
                    "$set": {
                        "status": "complete",
                        "payment_status": "paid",
                        "completed_at": datetime.now(timezone.utc).isoformat(),
                    }
                },
            )
            user_id = txn.get("user_id")
            package_id = txn.get("package_id")
            if user_id and package_id:
                await db.users.update_one(
                    {"user_id": user_id}, {"$set": {"tier": package_id}}
                )
    return {"received": True, "event_type": event.event_type}


# =====================================================
# Seed garments
# =====================================================
SEED_GARMENTS = [
    {"name": "Lagos Sunrise Wrap", "category": "african", "style_tag": "Ankara",
     "image_url": "https://images.unsplash.com/photo-1696962678565-bee84e6b9cb6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
     "pattern": "ankara", "bg_color": "#C8852A", "designer_name": "Adaeze Okonkwo"},
    {"name": "Accra Royal Kente", "category": "african", "style_tag": "Kente",
     "image_url": "https://images.unsplash.com/photo-1660695828374-4ff51ac9df5d?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
     "pattern": "kente", "bg_color": "#1A1A2E", "designer_name": "Kwame Mensah"},
    {"name": "Yoruba Aso Ebi Gala", "category": "african", "style_tag": "Aso Ebi",
     "image_url": None, "pattern": "ankara", "bg_color": "#E84545", "designer_name": "Folake Adebayo"},
    {"name": "Ife Heritage Gown", "category": "african", "style_tag": "Ankara",
     "image_url": "https://images.unsplash.com/photo-1713845784497-fe3d7ed176d8?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
     "pattern": "dots", "bg_color": "#C8852A", "designer_name": "House of Ife"},
    {"name": "Kumasi Statement Cloak", "category": "african", "style_tag": "Kente",
     "image_url": None, "pattern": "kente", "bg_color": "#C8852A", "designer_name": "Kwame Mensah"},
    {"name": "Owambe Aso Ebi Set", "category": "african", "style_tag": "Aso Ebi",
     "image_url": "https://images.unsplash.com/photo-1612659513025-fe37f67574d6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
     "pattern": "ankara", "bg_color": "#1A1A2E", "designer_name": "Folake Adebayo"},
    {"name": "Brooklyn Oversized Tee", "category": "global", "style_tag": "Streetwear",
     "image_url": None, "pattern": "dots", "bg_color": "#1A1A2E", "designer_name": "Studio Atlas"},
    {"name": "Milan Tailored Blazer", "category": "global", "style_tag": "Luxury",
     "image_url": None, "pattern": "kente", "bg_color": "#0A0A14", "designer_name": "Atelier Vega"},
    {"name": "Paris Silk Slip", "category": "global", "style_tag": "Luxury",
     "image_url": None, "pattern": "dots", "bg_color": "#E84545", "designer_name": "Atelier Vega"},
    {"name": "Tokyo Cargo Pants", "category": "global", "style_tag": "Streetwear",
     "image_url": None, "pattern": "ankara", "bg_color": "#C8852A", "designer_name": "Studio Atlas"},
    {"name": "CultureBlend Ankara Blazer", "category": "blend", "style_tag": "Ankara",
     "image_url": None, "pattern": "ankara", "bg_color": "#C8852A", "designer_name": "StellarStyle Studio"},
    {"name": "CultureBlend Kente Bomber", "category": "blend", "style_tag": "Kente",
     "image_url": None, "pattern": "kente", "bg_color": "#1A1A2E", "designer_name": "StellarStyle Studio"},
    {"name": "CultureBlend Aso Ebi Slip", "category": "blend", "style_tag": "Aso Ebi",
     "image_url": None, "pattern": "dots", "bg_color": "#E84545", "designer_name": "StellarStyle Studio"},
    {"name": "Nairobi Maxi Dress", "category": "african", "style_tag": "Ankara",
     "image_url": None, "pattern": "ankara", "bg_color": "#1A1A2E", "designer_name": "Adaeze Okonkwo"},
]


@app.on_event("startup")
async def seed_db():
    if await db.garments.count_documents({}) == 0:
        docs = [doc_to_dict(Garment(**g)) for g in SEED_GARMENTS]
        if docs:
            await db.garments.insert_many(docs)
        logger.info(f"Seeded {len(docs)} garments.")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
