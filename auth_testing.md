# Designer Auth Testing Playbook (StellarStyle AI)

V1 ships with **Google OAuth via Emergent only** — no admin, no waitlist.

## Create a Designer Session for Tests

```bash
mongosh "mongodb://localhost:27017/test_database" --eval "
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.designer.' + Date.now() + '@example.com',
  name: 'Test Designer',
  picture: 'https://via.placeholder.com/150',
  role: 'designer',
  tier: 'free',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Test Backend (Designer)
```bash
# /api/auth/me with cookie
curl -X GET "$API/api/auth/me" -H "Cookie: session_token=YOUR_TOKEN"
# or via Authorization header (fallback)
curl -X GET "$API/api/auth/me" -H "Authorization: Bearer YOUR_TOKEN"

# Logout
curl -X POST "$API/api/auth/logout" -H "Cookie: session_token=YOUR_TOKEN"
```

## Playwright cookie injection
```python
await page.context.add_cookies([{
    "name": "session_token",
    "value": "YOUR_SESSION_TOKEN",
    "domain": "stellarfit-try.preview.emergentagent.com",
    "path": "/",
    "httpOnly": True,
    "secure": True,
    "sameSite": "None"
}])
await page.goto("https://stellarfit-try.preview.emergentagent.com/dashboard")
```

## Cleanup
```bash
mongosh "mongodb://localhost:27017/test_database" --eval "
db.users.deleteMany({email: /test\.designer\./});
db.user_sessions.deleteMany({session_token: /test_session_/});
"
```

## Checklist
- [ ] /api/auth/me returns user when session_token cookie is set
- [ ] /api/dashboard/stats works with optional user (anonymous returns global stats)
- [ ] /api/garments?mine=true returns 401 without auth
- [ ] /api/garments?mine=true returns user's own garments with auth
- [ ] /api/billing/checkout requires auth (401 without)
- [ ] /api/auth/logout deletes session, clears cookie
- [ ] Frontend /dashboard redirects to /login if no session
- [ ] Frontend /billing/success redirects to /login if no session
- [ ] No /admin/* routes exist anymore
- [ ] No /api/waitlist* endpoints exist anymore
