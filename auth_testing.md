# Auth Testing Playbook (Lingua/Swiss)

## Test credentials
- Email/Password test user: created via signup form
- Google auth: real Google account required (Emergent OAuth flow)

## Manual quick test
```
curl -X POST $REACT_APP_BACKEND_URL/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test+1@example.com","password":"hunter2"}'

# Returns: { token, user }

curl -X GET $REACT_APP_BACKEND_URL/api/auth/me \
  -H "Authorization: Bearer <token>"

curl -X GET $REACT_APP_BACKEND_URL/api/progress \
  -H "Authorization: Bearer <token>"
```

## Google OAuth flow
1. Click "Continue with Google" on /login or /signup
2. Redirected to https://auth.emergentagent.com/?redirect=<window.origin>/dashboard
3. After auth user returns to /dashboard#session_id=...
4. AppRouter detects fragment, renders AuthCallback
5. AuthCallback POSTs /api/auth/google/session — backend exchanges with Emergent, sets httponly cookie + creates user_session record
6. checkAuth() runs, /api/auth/me returns user, navigate to /dashboard

## Browser cookie test
```
await page.context.add_cookies([{
  "name": "session_token", "value": "<token>",
  "domain": "<host>", "path": "/",
  "httpOnly": true, "secure": true, "sameSite": "None"
}])
```
