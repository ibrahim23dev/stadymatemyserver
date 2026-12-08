# StudyMate API

NestJS + TypeScript REST API using Prisma ORM and PostgreSQL. The frontend was not present in the checkout at scaffold time, so catalog fields and seed records should be reconciled against the real `src/data` files when available.

## Requirements

- Node.js 20 or newer
- PostgreSQL 15 or newer
- npm

## Local setup

```bash
npm install
cp .env.example .env
# Set DATABASE_URL and replace both JWT secrets with independent random values (32+ characters).
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

API base URL: `http://localhost:3001/api/v1`. Swagger UI: `http://localhost:3001/docs`.

Production deployment runs `npm run prisma:deploy` before `npm run start:prod`. Do not commit `.env` or use the example credentials outside local development. Put the API behind HTTPS; configure a trusted email provider before enabling account recovery.

## Implemented endpoint handlers

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Strong password policy; creates user and profile |
| POST | `/auth/login` | Public | bcrypt password verification |
| POST | `/auth/refresh` | Public token exchange | Opaque refresh token, stored as SHA-256 hash, rotation revokes prior token |
| POST | `/auth/logout` | Public token exchange | Revokes refresh token |
| GET | `/universities` | Public | Search, destination filter, sorting and pagination |
| GET | `/universities/:slug` | Public | Published university with public programs and scholarships |

## Planned endpoint contract

These routes are part of the agreed API surface, but their controllers/services are not implemented yet. Authentication guards and owner-scoped handlers must be completed before using any `/me/*` route.

| Area | Method and path | Expected behavior |
| --- | --- | --- |
| Auth | `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me` | Generic recovery response; single-use expiring reset token; current authenticated user |
| Programs | `GET /programs`, `GET /programs/:id` | Public list filters: `search`, `university`, `level`, `studyArea`, tuition range; pagination |
| Destinations | `GET /destinations`, `GET /destinations/:slug` | Published destination catalog and detail |
| Scholarships | `GET /scholarships`, `GET /scholarships/:id` | Search, university, category, deadline, pagination |
| Content | `GET /faqs`, `GET /site-content/:key` | Published FAQs and keyed homepage content |
| Public forms | `POST /contact-enquiries`, `POST /consultation-requests` | Validated, rate-limited submissions |
| Profile | `GET /me/profile`, `PATCH /me/profile` | Authenticated user's profile only |
| Saved universities | `GET /me/saved-universities`, `POST /me/saved-universities/:universityId`, `DELETE /me/saved-universities/:universityId` | Owner scoped; composite unique key makes save idempotent |
| Applications | `GET /me/applications`, `POST /me/applications`, `GET /me/applications/:id`, `PATCH /me/applications/:id` | Always scope reads/updates by authenticated `userId` |
| Consultations | `GET /me/consultations`, `POST /me/consultations` | Authenticated user's requests |
| Notifications | `GET /me/notifications`, `PATCH /me/notifications/:id/read` | Owner-scoped read and mark-read |

## Response and error conventions

List responses use `{ "data": [], "meta": { "total": 0, "page": 1, "pageSize": 20, "pageCount": 0 } }`. Request DTOs reject unknown properties and transform query types. NestJS standard HTTP errors are returned for validation, missing records, conflicts, and authentication failures. Do not return `passwordHash`, refresh token hashes, or reset token hashes from user-facing APIs.

## Example requests

```http
POST /api/v1/auth/register
Content-Type: application/json

{"email":"student@example.com","password":"Example!Pass123","firstName":"Amina","lastName":"Rahman"}
```

```http
GET /api/v1/universities?search=technology&destination=malaysia&page=1&pageSize=20&sortBy=name&sortOrder=asc
```

The auth response currently returns access and refresh tokens in JSON. Before browser deployment, implement the chosen secure refresh-token transport (prefer HttpOnly, Secure, SameSite cookie with CSRF protections for cookie-based refresh), authentication guards, and token revocation policy. Add rate limiting on login/register/recovery and public forms before production exposure.

## Database model

`prisma/schema.prisma` includes users, student profiles, refresh and reset tokens, destinations, universities, programs, scholarships, FAQs, site content, saved universities, applications, consultations, notifications, and contact enquiries. Catalog records include publication/sample flags and soft-delete timestamps where relevant. Monetary values use decimal amounts plus currency and period fields. Migrations live in `prisma/migrations` after running Prisma migrate.

## Seed data

`npm run prisma:seed` is intentionally safe and currently inserts no catalog rows: the StudyMate frontend and its static data were not present in this workspace. Import verified frontend records once that source is available, set `isSample=true` on demo entries, and keep public queries restricted to published records.
