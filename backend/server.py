from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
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


@api_router.get("/")
async def root():
    return {"message": "StellarStyle AI API"}


@api_router.post("/waitlist", response_model=WaitlistResponse)
async def join_waitlist(payload: WaitlistCreate):
    email_lower = payload.email.lower().strip()

    # Check if email already exists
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
    doc = entry.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.waitlist.insert_one(doc)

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


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
