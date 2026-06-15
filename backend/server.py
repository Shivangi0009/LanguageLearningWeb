"""Lingua Swiss — Language Learning Backend
FastAPI + MongoDB. Auth: Both Google (Emergent OAuth) + JWT email/password.
AI: Claude Sonnet 4.5 via emergentintegrations for example sentences & recommendations.
"""
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, Cookie
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, jwt, bcrypt, httpx, asyncio, resend
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
JWT_SECRET = os.environ['JWT_SECRET']
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
APP_NAME = os.environ.get('APP_NAME', 'Lingua/Swiss')
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Lingua Swiss API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("lingua")


# ============== MODELS ==============
class SignupReq(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginReq(BaseModel):
    email: EmailStr
    password: str

class ForgotReq(BaseModel):
    email: EmailStr

class ResetReq(BaseModel):
    token: str
    new_password: str

class ProgressUpdate(BaseModel):
    xp_delta: int = 0
    words_learned_delta: int = 0
    lessons_completed_delta: int = 0
    minutes_delta: int = 0
    correct: int = 0
    total: int = 0

class FavoriteReq(BaseModel):
    word_id: str
    word: str
    translation: str
    language: str

class QuizResultReq(BaseModel):
    language: str
    category: str
    score: int
    total: int
    duration_seconds: int = 0

class LessonCompleteReq(BaseModel):
    lesson_id: str
    language: str
    category: str
    xp: int = 20

class LanguageReq(BaseModel):
    language: str

class AiExampleReq(BaseModel):
    word: str
    translation: str
    language: str

class AiRecommendReq(BaseModel):
    language: str
    level: str = "beginner"


# ============== HELPERS ==============
def new_id(prefix: str = "id") -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def make_jwt(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7)}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def get_current_user(request: Request) -> dict:
    """Resolves user from either JWT bearer (custom auth) OR session_token cookie (Google OAuth)."""
    # 1. Try JWT bearer
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth.replace("Bearer ", "", 1)
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            user_id = payload.get("sub")
            user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
            if user:
                return user
        except jwt.PyJWTError:
            pass
        # Try as session_token (Google)
        session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
        if session:
            expires_at = session["expires_at"]
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at >= datetime.now(timezone.utc):
                user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
                if user:
                    return user

    # 2. Try session cookie (Google OAuth)
    session_token = request.cookies.get("session_token")
    if session_token:
        session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
        if session:
            expires_at = session["expires_at"]
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at >= datetime.now(timezone.utc):
                user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
                if user:
                    return user

    raise HTTPException(status_code=401, detail="Not authenticated")


async def ensure_user_progress(user_id: str):
    doc = await db.user_progress.find_one({"user_id": user_id}, {"_id": 0})
    if not doc:
        doc = {
            "user_id": user_id,
            "xp": 0,
            "words_learned": 0,
            "lessons_completed": 0,
            "minutes": 0,
            "streak": 0,
            "last_active": datetime.now(timezone.utc).isoformat(),
            "accuracy_num": 0,
            "accuracy_den": 0,
            "language": "spanish",
            "weekly": [0, 0, 0, 0, 0, 0, 0],  # last 7 days xp
            "badges": [],
        }
        await db.user_progress.insert_one(doc.copy())
    return doc


def public_user(user: dict) -> dict:
    return {
        "user_id": user["user_id"],
        "email": user.get("email"),
        "name": user.get("name"),
        "picture": user.get("picture"),
        "auth_provider": user.get("auth_provider", "email"),
    }


# ============== AUTH: JWT (Email/Password) ==============
@api.post("/auth/signup")
async def signup(body: SignupReq):
    existing = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = new_id("user")
    doc = {
        "user_id": user_id,
        "email": body.email.lower(),
        "name": body.name.strip() or body.email.split("@")[0],
        "password_hash": hash_password(body.password),
        "picture": None,
        "auth_provider": "email",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    await ensure_user_progress(user_id)
    token = make_jwt(user_id)
    return {"token": token, "user": public_user(doc)}


@api.post("/auth/login")
async def login(body: LoginReq):
    user = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    await ensure_user_progress(user["user_id"])
    token = make_jwt(user["user_id"])
    return {"token": token, "user": public_user(user)}


@api.post("/auth/forgot")
async def forgot(body: ForgotReq, request: Request):
    user = await db.users.find_one({"email": body.email.lower()}, {"_id": 0})
    # Always return ok to avoid leaking which emails are registered
    if not user or not user.get("password_hash"):
        return {"ok": True, "message": "If the account exists, a reset email has been sent."}

    token = uuid.uuid4().hex + uuid.uuid4().hex  # 64 chars
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    await db.password_resets.insert_one({
        "token": token,
        "user_id": user["user_id"],
        "email": user["email"],
        "expires_at": expires_at.isoformat(),
        "used": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    # Build reset URL using the Origin / Referer header so it lands on the right host
    origin = request.headers.get("origin") or request.headers.get("referer", "").rstrip("/")
    if origin.endswith("/"): origin = origin[:-1]
    if not origin:
        origin = ""  # frontend will treat empty as current origin
    reset_url = f"{origin}/reset-password?token={token}"

    html = f"""
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f8f6;font-family:Helvetica,Arial,sans-serif;padding:48px 0">
      <tr><td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e5e5e0">
          <tr><td style="padding:40px">
            <div style="font-family:Georgia,serif;font-size:28px;letter-spacing:-0.5px;color:#111">{APP_NAME}</div>
            <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#888;margin-top:24px">Password reset</div>
            <h1 style="font-family:Georgia,serif;font-size:32px;line-height:1.1;color:#111;margin:8px 0 24px;font-weight:500">Reset your password.</h1>
            <p style="color:#444;line-height:1.6;font-size:14px">
              We received a request to reset the password for <strong>{user["email"]}</strong>.
              Click the button below within one hour to choose a new password.
              If you didn't request this, you may safely ignore this email.
            </p>
            <p style="margin:32px 0">
              <a href="{reset_url}" style="background:#D94532;color:#ffffff;text-decoration:none;padding:14px 28px;display:inline-block;font-size:14px">Reset password</a>
            </p>
            <p style="color:#777;font-size:12px;line-height:1.6;word-break:break-all">
              Or paste this link into your browser:<br/>
              <span style="color:#444">{reset_url}</span>
            </p>
            <div style="border-top:1px solid #eee;margin-top:40px;padding-top:16px;font-size:11px;color:#999;font-family:'Courier New',monospace;letter-spacing:0.15em;text-transform:uppercase">
              {APP_NAME} · est. 2026
            </div>
          </td></tr>
        </table>
      </td></tr>
    </table>
    """

    if not RESEND_API_KEY:
        logger.warning("RESEND_API_KEY missing — reset email not sent. Token=%s", token)
        return {"ok": True, "message": "If the account exists, a reset email has been sent.", "debug_token": token}

    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [user["email"]],
            "subject": f"Reset your {APP_NAME} password",
            "html": html,
        }
        result = await asyncio.to_thread(resend.Emails.send, params)
        logger.info("Reset email sent id=%s", result.get("id") if isinstance(result, dict) else result)
    except Exception as e:
        logger.exception("Failed to send reset email: %s", e)
        # Still return ok to avoid leaking failure mode
    return {"ok": True, "message": "If the account exists, a reset email has been sent."}


@api.post("/auth/reset")
async def reset_password(body: ResetReq):
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    doc = await db.password_resets.find_one({"token": body.token}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    if doc.get("used"):
        raise HTTPException(status_code=400, detail="Token already used")
    expires_at = doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Token expired")

    await db.users.update_one(
        {"user_id": doc["user_id"]},
        {"$set": {"password_hash": hash_password(body.new_password)}}
    )
    await db.password_resets.update_one({"token": body.token}, {"$set": {"used": True}})
    return {"ok": True}


# ============== AUTH: Google (Emergent OAuth) ==============
@api.post("/auth/google/session")
async def google_session(request: Request, response: Response):
    """Exchange session_id (from URL hash) for a session_token cookie."""
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    async with httpx.AsyncClient(timeout=15) as hx:
        r = await hx.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session_id")
    data = r.json()

    email = data["email"].lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data.get("name"), "picture": data.get("picture")}}
        )
    else:
        user_id = new_id("user")
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": data.get("name"),
            "picture": data.get("picture"),
            "auth_provider": "google",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    await ensure_user_progress(user_id)

    session_token = data["session_token"]
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7 * 24 * 3600,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": public_user(user)}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)


@api.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ============== USER LANGUAGE ==============
@api.post("/user/language")
async def set_language(body: LanguageReq, user: dict = Depends(get_current_user)):
    await ensure_user_progress(user["user_id"])
    await db.user_progress.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"language": body.language}}
    )
    return {"ok": True, "language": body.language}


# ============== PROGRESS ==============
@api.get("/progress")
async def get_progress(user: dict = Depends(get_current_user)):
    p = await ensure_user_progress(user["user_id"])
    p.pop("_id", None)
    accuracy = 0
    if p["accuracy_den"] > 0:
        accuracy = round(100 * p["accuracy_num"] / p["accuracy_den"])
    p["accuracy"] = accuracy
    return p


@api.post("/progress/update")
async def update_progress(body: ProgressUpdate, user: dict = Depends(get_current_user)):
    p = await ensure_user_progress(user["user_id"])
    now = datetime.now(timezone.utc)
    last = p.get("last_active")
    if isinstance(last, str):
        try:
            last_dt = datetime.fromisoformat(last)
        except Exception:
            last_dt = now
    else:
        last_dt = last or now
    if last_dt.tzinfo is None:
        last_dt = last_dt.replace(tzinfo=timezone.utc)

    streak = p.get("streak", 0)
    delta_days = (now.date() - last_dt.date()).days
    if delta_days == 0:
        pass
    elif delta_days == 1:
        streak += 1
    else:
        streak = 1

    weekly = p.get("weekly", [0] * 7)
    weekly = weekly[-7:] if len(weekly) >= 7 else (weekly + [0] * (7 - len(weekly)))
    weekly[-1] = weekly[-1] + body.xp_delta

    update = {
        "$inc": {
            "xp": body.xp_delta,
            "words_learned": body.words_learned_delta,
            "lessons_completed": body.lessons_completed_delta,
            "minutes": body.minutes_delta,
            "accuracy_num": body.correct,
            "accuracy_den": body.total,
        },
        "$set": {
            "last_active": now.isoformat(),
            "streak": streak,
            "weekly": weekly,
        }
    }
    await db.user_progress.update_one({"user_id": user["user_id"]}, update)

    # Badges
    new_p = await db.user_progress.find_one({"user_id": user["user_id"]}, {"_id": 0})
    badges = set(new_p.get("badges", []))
    if new_p["xp"] >= 100: badges.add("century")
    if new_p["xp"] >= 500: badges.add("scholar")
    if new_p["xp"] >= 1000: badges.add("polyglot")
    if new_p["streak"] >= 3: badges.add("streak_3")
    if new_p["streak"] >= 7: badges.add("streak_7")
    if new_p["words_learned"] >= 50: badges.add("vocab_50")
    if new_p["lessons_completed"] >= 5: badges.add("lesson_5")
    if set(badges) != set(new_p.get("badges", [])):
        await db.user_progress.update_one(
            {"user_id": user["user_id"]}, {"$set": {"badges": list(badges)}}
        )
    return {"ok": True}


# ============== FAVORITES ==============
@api.get("/favorites")
async def list_favorites(user: dict = Depends(get_current_user)):
    items = await db.favorites.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(500)
    return items


@api.post("/favorites/toggle")
async def toggle_favorite(body: FavoriteReq, user: dict = Depends(get_current_user)):
    existing = await db.favorites.find_one(
        {"user_id": user["user_id"], "word_id": body.word_id}, {"_id": 0}
    )
    if existing:
        await db.favorites.delete_one({"user_id": user["user_id"], "word_id": body.word_id})
        return {"favorited": False}
    doc = body.model_dump()
    doc["user_id"] = user["user_id"]
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.favorites.insert_one(doc)
    return {"favorited": True}


# ============== QUIZ HISTORY ==============
@api.post("/quiz/result")
async def quiz_result(body: QuizResultReq, user: dict = Depends(get_current_user)):
    doc = body.model_dump()
    doc["user_id"] = user["user_id"]
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["quiz_id"] = new_id("quiz")
    await db.quiz_results.insert_one(doc.copy())
    doc.pop("_id", None)
    return doc


@api.get("/quiz/history")
async def quiz_history(user: dict = Depends(get_current_user)):
    items = await db.quiz_results.find(
        {"user_id": user["user_id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return items


# ============== LEADERBOARD ==============
@api.get("/leaderboard")
async def leaderboard():
    pipeline = [
        {"$sort": {"xp": -1}},
        {"$limit": 20},
        {"$lookup": {"from": "users", "localField": "user_id", "foreignField": "user_id", "as": "u"}},
        {"$unwind": "$u"},
        {"$project": {
            "_id": 0,
            "user_id": 1, "xp": 1, "streak": 1, "lessons_completed": 1,
            "name": "$u.name", "picture": "$u.picture"
        }}
    ]
    items = await db.user_progress.aggregate(pipeline).to_list(20)
    return items


# ============== AI (Claude Sonnet 4.5) ==============
LANG_NAMES = {
    "english": "English", "spanish": "Spanish", "french": "French",
    "german": "German", "hindi": "Hindi",
}

async def _claude_complete(system: str, user_text: str, session_id: str) -> str:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")
    msg = UserMessage(text=user_text)
    res = await chat.send_message(msg)
    return str(res)


@api.post("/ai/example")
async def ai_example(body: AiExampleReq, user: dict = Depends(get_current_user)):
    lang = LANG_NAMES.get(body.language, body.language.title())
    try:
        text = await _claude_complete(
            system=f"You are a {lang} language tutor. Always reply in JSON only.",
            user_text=(
                f'Generate one beginner-friendly example sentence in {lang} using the word '
                f'"{body.word}" (which means "{body.translation}" in English). '
                f'Return strictly JSON: {{"sentence":"...","translation":"..."}}'
            ),
            session_id=f"ex_{user['user_id']}_{body.word}",
        )
        import json as _json, re
        m = re.search(r"\{[\s\S]*\}", text)
        if m:
            return _json.loads(m.group(0))
        return {"sentence": text, "translation": ""}
    except Exception as e:
        logger.exception("ai_example failed")
        return {"sentence": f"({body.word} — example unavailable)", "translation": "", "error": str(e)}


@api.post("/ai/recommend")
async def ai_recommend(body: AiRecommendReq, user: dict = Depends(get_current_user)):
    lang = LANG_NAMES.get(body.language, body.language.title())
    try:
        text = await _claude_complete(
            system=f"You are a {lang} learning coach. Reply in JSON only.",
            user_text=(
                f'Recommend 5 high-priority vocabulary words for a {body.level} {lang} learner. '
                f'Return JSON: {{"words":[{{"word":"...","translation":"...","why":"..."}}]}}'
            ),
            session_id=f"rec_{user['user_id']}_{body.language}",
        )
        import json as _json, re
        m = re.search(r"\{[\s\S]*\}", text)
        if m:
            return _json.loads(m.group(0))
        return {"words": []}
    except Exception as e:
        logger.exception("ai_recommend failed")
        return {"words": [], "error": str(e)}


# ============== HEALTH ==============
@api.get("/")
async def root():
    return {"status": "ok", "service": "lingua-swiss"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
