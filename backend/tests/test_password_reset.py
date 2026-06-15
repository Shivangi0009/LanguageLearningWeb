"""Password reset flow tests — Iteration 2 feature.

Exercises POST /api/auth/forgot + POST /api/auth/reset.
Token is read directly from MongoDB password_resets collection
because email delivery in Resend test-mode only reaches the account
owner's verified inbox.
"""
import os
import uuid
import pytest
import requests
from datetime import datetime, timezone, timedelta
from pathlib import Path

from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv(Path("/app/backend/.env"))

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://speak-flow-60.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]

SEED_EMAIL = "test.learner@linguaswiss.dev"
SEED_PASSWORD = "Pass1234!"


@pytest.fixture(scope="module")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def db():
    client = MongoClient(MONGO_URL)
    return client[DB_NAME]


def _latest_token_for(db, email):
    docs = list(db.password_resets.find({"email": email.lower()}).sort("created_at", -1).limit(1))
    return docs[0] if docs else None


def _ensure_seed_user(http):
    r = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
    if r.status_code != 200:
        http.post(f"{API}/auth/signup", json={"name": "Test Learner", "email": SEED_EMAIL, "password": SEED_PASSWORD})


# ---------- /auth/forgot ----------
class TestForgot:
    def test_forgot_valid_email_creates_record(self, http, db):
        _ensure_seed_user(http)
        r = http.post(f"{API}/auth/forgot", json={"email": SEED_EMAIL})
        assert r.status_code == 200, r.text
        body = r.json()
        assert body.get("ok") is True
        assert "message" in body

        rec = _latest_token_for(db, SEED_EMAIL)
        assert rec is not None, "password_resets doc not created"
        assert rec.get("used") is False
        assert isinstance(rec.get("token"), str) and len(rec["token"]) >= 32
        exp = rec["expires_at"]
        if isinstance(exp, str):
            exp = datetime.fromisoformat(exp)
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        delta = exp - datetime.now(timezone.utc)
        assert timedelta(minutes=50) < delta < timedelta(minutes=70), f"expires_at not ~1h ahead: {delta}"

    def test_forgot_unknown_email_returns_ok_no_leak(self, http):
        r = http.post(f"{API}/auth/forgot", json={"email": f"TEST_nope_{uuid.uuid4().hex[:6]}@nowhere.dev"})
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------- /auth/reset ----------
class TestReset:
    def test_reset_invalid_token_400(self, http):
        r = http.post(f"{API}/auth/reset", json={"token": "definitely_not_a_real_token", "new_password": "NewPass1234!"})
        assert r.status_code == 400

    def test_reset_short_password_400(self, http, db):
        _ensure_seed_user(http)
        http.post(f"{API}/auth/forgot", json={"email": SEED_EMAIL})
        rec = _latest_token_for(db, SEED_EMAIL)
        assert rec is not None
        r = http.post(f"{API}/auth/reset", json={"token": rec["token"], "new_password": "abc"})
        assert r.status_code == 400

    def test_reset_expired_token_400(self, http, db):
        token = uuid.uuid4().hex + uuid.uuid4().hex
        user = db.users.find_one({"email": SEED_EMAIL})
        assert user is not None
        db.password_resets.insert_one({
            "token": token,
            "user_id": user["user_id"],
            "email": SEED_EMAIL,
            "expires_at": (datetime.now(timezone.utc) - timedelta(minutes=1)).isoformat(),
            "used": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        r = http.post(f"{API}/auth/reset", json={"token": token, "new_password": "NewPass1234!"})
        assert r.status_code == 400

    def test_reset_full_happy_path_and_replay(self, http, db):
        """forgot -> reset -> login(new) -> replay blocked -> revert to Pass1234!"""
        _ensure_seed_user(http)

        r = http.post(f"{API}/auth/forgot", json={"email": SEED_EMAIL})
        assert r.status_code == 200
        rec = _latest_token_for(db, SEED_EMAIL)
        assert rec is not None and rec["used"] is False
        token = rec["token"]

        new_pw = "BrandNew9!"
        r2 = http.post(f"{API}/auth/reset", json={"token": token, "new_password": new_pw})
        assert r2.status_code == 200, r2.text
        assert r2.json().get("ok") is True

        # token now marked used
        rec_used = db.password_resets.find_one({"token": token})
        assert rec_used.get("used") is True

        # old password fails
        r_old = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
        assert r_old.status_code == 401

        # new password succeeds
        r_new = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": new_pw})
        assert r_new.status_code == 200
        assert "token" in r_new.json()

        # replay same token blocked
        r_replay = http.post(f"{API}/auth/reset", json={"token": token, "new_password": "AnotherPass1!"})
        assert r_replay.status_code == 400

        # CLEANUP — revert to Pass1234!
        http.post(f"{API}/auth/forgot", json={"email": SEED_EMAIL})
        rec2 = _latest_token_for(db, SEED_EMAIL)
        assert rec2 is not None and rec2["used"] is False
        r_revert = http.post(f"{API}/auth/reset", json={"token": rec2["token"], "new_password": SEED_PASSWORD})
        assert r_revert.status_code == 200
        r_final = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
        assert r_final.status_code == 200
