# Lingua/Swiss — Product Requirements Document

## Original Problem Statement
Build a modern, full-stack Language Learning Web App with auth (Email/Password + Google), flashcards (flip + TTS + spaced repetition), lessons (vocab/grammar/phrases/conversations/pronunciation), quizzes, progress dashboard (XP/streak/badges/charts), favorites, leaderboard, dark/light mode, AI-powered features (example sentences, recommendations).

## Tech Stack
- React (CRA), TailwindCSS, framer-motion, recharts, sonner, @phosphor-icons/react
- FastAPI + Motor (MongoDB)
- Emergent integrations: Claude Sonnet 4.5 for AI features, Emergent OAuth for Google sign-in
- Web Speech API for TTS (browser-native)

## Architecture
- All backend routes under `/api`
- Auth: JWT bearer (email/password) **AND** session_token cookie (Google OAuth) — both accepted by `get_current_user`
- MongoDB collections: `users`, `user_sessions`, `user_progress`, `favorites`, `quiz_results`
- Frontend uses `REACT_APP_BACKEND_URL` for all API calls. Cookies via `withCredentials: true`.

## User Personas
- Serious adult learner — wants editorial, non-childish UI
- Student preparing for travel/exam
- Polyglot collecting languages

## Core Requirements (static)
- 5 languages: Spanish, French, German, English, Hindi
- 7 lesson categories (vocab, grammar, phrases, conversations, pronunciation, daily, tests)
- TTS pronunciation on every word
- Progress dashboard with weekly chart, badges, accuracy
- Both auth flows (JWT + Google)

## Implemented (2026-06-15)
- ✅ Landing page (editorial Swiss design, terracotta accent, Cormorant Garamond)
- ✅ Auth: signup/login/forgot/logout (JWT) + Google OAuth flow + callback
- ✅ Dashboard with stats, weekly/monthly charts, badges, quick actions
- ✅ Language selection page
- ✅ Lessons grid + per-category detail (vocab, grammar, phrases, conversations, pronunciation, daily, tests)
- ✅ Flashcards with framer-motion 3D flip, TTS, favorite, spaced-repetition grading (Hard/Good/Easy), AI example button
- ✅ Quiz with MCQ/Fill/Match, instant feedback, results page, quiz history
- ✅ Leaderboard, Favorites, Profile (all badges), Settings (theme, language, export)
- ✅ Sidebar nav, mobile bottom nav, dark/light mode
- ✅ Claude Sonnet 4.5 wired via emergentintegrations for `/api/ai/example` and `/api/ai/recommend`
- ✅ Backend tested 16/16 pytest, frontend e2e validated

## Prioritized Backlog
### P1
- Email-actual password reset (currently demo-mode forgot endpoint)
- PDF export of progress (currently demo toast)
- Notifications (browser notification API + reminder scheduling)
- AI recommendation surfaced on Dashboard
### P2
- Listening drills (audio + transcription input)
- Social share for achievements (OG image generation)
- Offline mode (PWA + IndexedDB)
- Multi-language UI (i18n)
- Microphone-based pronunciation scoring

## Next Tasks
1. Email reset flow with Resend or SMTP
2. AI-recommend integration in Dashboard ("Recommended for you" panel)
3. PWA / offline mode

## Iteration 2 (2026-06-15) — Implemented
- ✅ Real email-based password reset via Resend (`/auth/forgot` + `/auth/reset`)
  - 1-hour token TTL, single-use, no-leak response, MongoDB `password_resets` collection
  - HTML email template with editorial brand styling
  - Frontend pages: `/forgot` (with success state) and `/reset-password?token=...`
- ✅ Microphone-based pronunciation scoring (Web Speech `SpeechRecognition` + Levenshtein)
  - Chrome/Edge only with graceful "speech-unsupported" fallback for Firefox/Safari
  - Scoring labels: Excellent (≥90%) / Good (≥75%) / Close (≥50%) / Try again
  - Auto-rewards +5 XP on ≥50% scores, logs accuracy via `/api/progress/update`
  - Available on `/lessons/pronunciation` (all words) and on each Flashcard front face

## Remaining Backlog
### P1
- "Recommended for you" panel on Dashboard powered by `/api/ai/recommend`
- True PDF export of progress
### P2
- Listening drills (audio + transcription input)
- Social share for achievements (OG image generation)
- Offline mode (PWA + IndexedDB)
- Multi-language UI (i18n)
