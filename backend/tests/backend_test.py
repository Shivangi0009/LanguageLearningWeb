"""Lingua Swiss backend pytest suite — covers auth, progress, favorites, quiz, leaderboard, AI."""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://speak-flow-60.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

# Pre-seeded test user (per review request)
SEED_EMAIL = "test.learner@linguaswiss.dev"
SEED_PASSWORD = "Pass1234!"


@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def seed_token(http):
    # try login; if fails (404/401), signup
    r = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
    if r.status_code != 200:
        http.post(f"{API}/auth/signup", json={"name": "Test Learner", "email": SEED_EMAIL, "password": SEED_PASSWORD})
        r = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
    assert r.status_code == 200, f"Could not authenticate seed user: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture
def auth_headers(seed_token):
    return {"Authorization": f"Bearer {seed_token}", "Content-Type": "application/json"}


# ---------- Health ----------
def test_root_ok(http):
    r = http.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# ---------- Auth ----------
class TestAuth:
    def test_signup_creates_user(self, http):
        email = f"TEST_user_{uuid.uuid4().hex[:8]}@linguaswiss.dev"
        r = http.post(f"{API}/auth/signup", json={"name": "Tester", "email": email, "password": "Pass1234!"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert "token" in d and isinstance(d["token"], str) and len(d["token"]) > 20
        assert d["user"]["email"] == email.lower()
        assert d["user"]["auth_provider"] == "email"

    def test_signup_duplicate_email_400(self, http):
        email = f"TEST_dup_{uuid.uuid4().hex[:8]}@linguaswiss.dev"
        http.post(f"{API}/auth/signup", json={"name": "Dup", "email": email, "password": "Pass1234!"})
        r = http.post(f"{API}/auth/signup", json={"name": "Dup", "email": email, "password": "Pass1234!"})
        assert r.status_code == 400

    def test_login_success(self, http, seed_token):
        r = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD})
        assert r.status_code == 200
        assert "token" in r.json()

    def test_login_invalid_credentials(self, http):
        r = http.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_with_bearer(self, http, auth_headers):
        r = http.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == SEED_EMAIL
        assert "user_id" in d

    def test_me_without_token_401(self, http):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_forgot_returns_ok(self, http):
        r = http.post(f"{API}/auth/forgot", json={"email": SEED_EMAIL})
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_forgot_unknown_email_no_leak(self, http):
        # Should also return 200/ok even for non-existent emails
        r = http.post(f"{API}/auth/forgot", json={"email": f"TEST_unknown_{uuid.uuid4().hex[:6]}@nope.dev"})
        assert r.status_code == 200
        assert r.json().get("ok") is True

    def test_logout(self, http, auth_headers):
        r = http.post(f"{API}/auth/logout", headers=auth_headers)
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------- Progress ----------
class TestProgress:
    def test_get_progress(self, http, auth_headers):
        r = http.get(f"{API}/progress", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        for k in ["xp", "streak", "words_learned", "lessons_completed", "weekly", "accuracy"]:
            assert k in d
        assert isinstance(d["weekly"], list)

    def test_update_progress_increments_xp(self, http, auth_headers):
        before = http.get(f"{API}/progress", headers=auth_headers).json()
        r = http.post(f"{API}/progress/update", headers=auth_headers,
                      json={"xp_delta": 25, "words_learned_delta": 1, "correct": 1, "total": 1})
        assert r.status_code == 200
        after = http.get(f"{API}/progress", headers=auth_headers).json()
        assert after["xp"] == before["xp"] + 25
        assert after["words_learned"] == before["words_learned"] + 1

    def test_set_language(self, http, auth_headers):
        r = http.post(f"{API}/user/language", headers=auth_headers, json={"language": "french"})
        assert r.status_code == 200
        assert r.json()["language"] == "french"
        p = http.get(f"{API}/progress", headers=auth_headers).json()
        assert p["language"] == "french"
        # reset
        http.post(f"{API}/user/language", headers=auth_headers, json={"language": "spanish"})


# ---------- Favorites ----------
class TestFavorites:
    def test_toggle_add_then_remove(self, http, auth_headers):
        word_id = f"TEST_fav_{uuid.uuid4().hex[:6]}"
        payload = {"word_id": word_id, "word": "hola", "translation": "hello", "language": "spanish"}
        r1 = http.post(f"{API}/favorites/toggle", headers=auth_headers, json=payload)
        assert r1.status_code == 200
        assert r1.json()["favorited"] is True

        favs = http.get(f"{API}/favorites", headers=auth_headers).json()
        assert any(f["word_id"] == word_id for f in favs)

        r2 = http.post(f"{API}/favorites/toggle", headers=auth_headers, json=payload)
        assert r2.status_code == 200
        assert r2.json()["favorited"] is False

        favs2 = http.get(f"{API}/favorites", headers=auth_headers).json()
        assert not any(f["word_id"] == word_id for f in favs2)


# ---------- Quiz ----------
class TestQuiz:
    def test_quiz_result_and_history(self, http, auth_headers):
        body = {"language": "spanish", "category": "vocabulary", "score": 5, "total": 6, "duration_seconds": 30}
        r = http.post(f"{API}/quiz/result", headers=auth_headers, json=body)
        assert r.status_code == 200
        d = r.json()
        assert d["score"] == 5 and d["total"] == 6 and "quiz_id" in d

        hist = http.get(f"{API}/quiz/history", headers=auth_headers)
        assert hist.status_code == 200
        items = hist.json()
        assert isinstance(items, list) and len(items) >= 1
        assert any(it.get("quiz_id") == d["quiz_id"] for it in items)


# ---------- Leaderboard ----------
def test_leaderboard(http):
    r = http.get(f"{API}/leaderboard")
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    if items:
        assert "xp" in items[0] and "name" in items[0]


# ---------- AI ----------
def test_ai_example_no_500(http, auth_headers):
    r = http.post(f"{API}/ai/example", headers=auth_headers,
                  json={"word": "hola", "translation": "hello", "language": "spanish"}, timeout=45)
    assert r.status_code == 200, r.text
    d = r.json()
    assert "sentence" in d
    assert isinstance(d["sentence"], str) and len(d["sentence"]) > 0
