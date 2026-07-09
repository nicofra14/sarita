from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Admin token for /stats
ADMIN_TOKEN = os.environ.get('ADMIN_TOKEN', 'secret-stats-2026')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ---- Models ----
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


ALLOWED_EVENT_TYPES = {
    "page_view",
    "math_passed",
    "gate_passed",
    "gate_failed",
    "cta_onlyfans_click",
    "cta_tips_click",
    "cta_telegram_click",
    "cta_whatsapp_click",
}


class EventCreate(BaseModel):
    type: str
    session_id: Optional[str] = None


class Event(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str
    session_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ---- Routes ----
@api_router.get("/")
async def root():
    return {"message": "Hello World"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


@api_router.post("/events", response_model=Event)
async def create_event(input: EventCreate):
    if input.type not in ALLOWED_EVENT_TYPES:
        raise HTTPException(status_code=400, detail="Invalid event type")
    event = Event(type=input.type, session_id=input.session_id)
    doc = event.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.events.insert_one(doc)
    return event


@api_router.get("/stats")
async def get_stats(
    x_admin_token: Optional[str] = Header(default=None),
    token: Optional[str] = None,
    start: Optional[str] = None,
    end: Optional[str] = None,
):
    supplied = x_admin_token or token
    if supplied != ADMIN_TOKEN:
        raise HTTPException(status_code=401, detail="Unauthorized")

    # Optional date-range filter: `start` and `end` should be ISO date strings
    # (e.g. '2026-07-01' or '2026-07-01T00:00:00Z'). Timestamps in the DB are
    # stored as ISO strings, so we can use straightforward string comparison.
    match_stage = {}
    if start:
        match_stage.setdefault("timestamp", {})["$gte"] = start
    if end:
        # If end is a bare date, extend to end-of-day (inclusive)
        end_val = end
        if len(end) == 10:  # 'YYYY-MM-DD'
            end_val = end + "T23:59:59.999999+00:00"
        match_stage.setdefault("timestamp", {})["$lte"] = end_val

    pipeline = []
    if match_stage:
        pipeline.append({"$match": match_stage})
    pipeline.append({"$group": {"_id": "$type", "count": {"$sum": 1}}})

    cursor = db.events.aggregate(pipeline)
    counts = {row["_id"]: row["count"] async for row in cursor}

    page_views = counts.get("page_view", 0)
    math_passed = counts.get("math_passed", 0)
    gate_passed = counts.get("gate_passed", 0)
    gate_failed = counts.get("gate_failed", 0)
    onlyfans = counts.get("cta_onlyfans_click", 0)
    tips = counts.get("cta_tips_click", 0)
    telegram = counts.get("cta_telegram_click", 0)
    whatsapp = counts.get("cta_whatsapp_click", 0)

    def pct(num, den):
        return round((num / den) * 100, 1) if den else 0.0

    # Recent 50 events matching the same filter
    recent_query = {}
    if match_stage:
        recent_query = match_stage
    recent_cursor = (
        db.events.find(recent_query, {"_id": 0})
        .sort("timestamp", -1)
        .limit(50)
    )
    recent = await recent_cursor.to_list(50)

    # First and last event timestamps (respect the filter for consistency)
    first_doc = await db.events.find_one(
        recent_query, {"_id": 0, "timestamp": 1}, sort=[("timestamp", 1)]
    )
    last_doc = await db.events.find_one(
        recent_query, {"_id": 0, "timestamp": 1}, sort=[("timestamp", -1)]
    )
    first_ts = first_doc.get("timestamp") if first_doc else None
    last_ts = last_doc.get("timestamp") if last_doc else None

    return {
        "totals": {
            "page_views": page_views,
            "math_passed": math_passed,
            "gate_passed": gate_passed,
            "gate_failed": gate_failed,
            "cta_onlyfans_click": onlyfans,
            "cta_tips_click": tips,
            "cta_telegram_click": telegram,
            "cta_whatsapp_click": whatsapp,
        },
        "conversion": {
            "views_to_math_pct": pct(math_passed, page_views),
            "math_to_confirmed_pct": pct(gate_passed, math_passed),
            "views_to_passed_pct": pct(gate_passed, page_views),
            "passed_to_onlyfans_pct": pct(onlyfans, gate_passed),
            "passed_to_tips_pct": pct(tips, gate_passed),
            "passed_to_telegram_pct": pct(telegram, gate_passed),
            "passed_to_whatsapp_pct": pct(whatsapp, gate_passed),
            "onlyfans_vs_tips_ratio": (
                round(onlyfans / tips, 2) if tips else (float(onlyfans) if onlyfans else 0.0)
            ),
        },
        "range": {
            "first_event": first_ts,
            "last_event": last_ts,
            "server_now": datetime.now(timezone.utc).isoformat(),
            "filter_start": start,
            "filter_end": end,
        },
        "recent_events": recent,
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
