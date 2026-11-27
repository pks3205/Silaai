# API reference

All paths are under `/api`, JSON request/response, same-origin cookie credentials. Errors contain `{ "error": "message" }`. Production uses Secure cookies and requires HTTPS.

| Method | Path                 | Behaviour                                                          |
| ------ | -------------------- | ------------------------------------------------------------------ |
| POST   | `/auth/register`     | `{email,password,name?}`; password 10–128 chars; starts session    |
| POST   | `/auth/login`        | `{email,password}`; starts session                                 |
| GET    | `/me`                | signed-in public account fields                                    |
| POST   | `/auth/logout`       | revokes current session                                            |
| GET    | `/records/:kind`     | current user's records, most-recently updated first                |
| POST   | `/records/:kind`     | create, or update owned `id`; returns saved object                 |
| DELETE | `/records/:kind/:id` | deletes only the current user's matching record                    |
| GET    | `/export`            | current user and their records (no password hashes/session tokens) |
| DELETE | `/account`           | deletes account, sessions and records via FK cascade               |
| POST   | `/ai`                | `{message}` up to 6,000 chars; server-only provider forwarding     |

Kinds: `profiles`, `projects`, `patterns`, `customers`, `orders`, `lessons`, `preferences`.

Profile example:

```json
{
  "name": "My measurements",
  "category": "Women",
  "confirmed": true,
  "values": { "waist": 76, "length": 60 }
}
```

Measurements use canonical cm; each must be positive and <=500. The browser explicitly requests confirmation. A server cannot independently verify a physical measurement. Pattern POST accepts `{name,inputs:{waist,length,ease,seam,hem}}` and recalculates rather than trusting client geometry.

Order example:

```json
{
  "name": "Circle skirt",
  "customer": "an-owned-customer-id",
  "delivery": "2026-12-20",
  "price": 1200,
  "advance": 400,
  "status": "New"
}
```

Customer existence/ownership and nonnegative price/advance (advance <= price) are validated server-side. Date syntax is validated; calendar/business schedule validation is still pending.

## Persistence

`server/index.js` creates SQLite `users`, `sessions`, and `records`. Foreign keys cascade account removal. Records have a user/kind index. `data/` is excluded from Git. Existing kind and owner cannot be changed through upsert. There are no private file URLs because upload storage is not implemented.

## Security baseline and remaining work

- Scrypt with per-password random salt; timing-safe password comparison.
- Cryptographically random sessions expire after seven days; HttpOnly, SameSite=Strict, Secure in production.
- Prepared SQL statements and per-user WHERE clauses.
- 1 MB JSON body limit; bounded field schemas; 120 API requests/minute/IP; 10 login requests/minute/IP; Helmet headers.
- SameSite strict cookies mitigate cross-site form requests; dedicated Origin/CSRF protections and reverse-proxy configuration need production review.
- No email verification/recovery, MFA, audit ledger, at-rest database encryption, scalable distributed rate limiter, session management UI or independent penetration test.
- Account deletion removes database rows, not external backups; define retention/backup deletion policy before use with real customer data.
- Rate limits use direct client addresses. Configure and test a trusted proxy explicitly for a deployed environment rather than blindly trusting forwarded IP headers.
