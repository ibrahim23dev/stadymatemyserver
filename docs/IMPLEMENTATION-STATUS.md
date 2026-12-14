# StudyMate implementation status

Last updated: 2026-12-15.

This document records actual implementation, not planned capability.

## Implemented

- JWT access-token strategy, active-account validation, authentication guard, role metadata and role guard.
- Registration, login, atomic refresh-token consumption, logout, logout-all, current user and password change.
- Public destinations, universities, programs, scholarships, FAQs and site-content reads with publication filtering.
- Public contact-enquiry and consultation-request submission.
- Student dashboard, profile, saved universities, draft applications, submission, withdrawal, notifications and consultations.
- ADMIN-only university management: all-state listing, complete detail, draft creation, update, publish, unpublish, transactional archive and restore.
- Liveness and PostgreSQL readiness endpoints.
- Environment validation, global request throttling, Helmet, strict DTO validation and configurable Swagger.

## Not yet implemented

- Password recovery and email verification delivery workflow.
- Faculty, intake and admission-requirement models and APIs.
- Complete application state history/state machine and administrative processing.
- Private document storage, upload, review and malware-scanning integration.
- Activity tracking, messaging, complete admin CRUD/dashboard, audit logs and business settings.
- Full integration/E2E test suite and disposable-database migration verification.

The backend must not be described as production-ready while these items remain open.

## Verification

- TypeScript typecheck: passed.
- ESLint: passed.
- Jest: 4 unit tests passed, including ADMIN/STUDENT role-boundary checks; comprehensive suites remain pending.
- Nest production build: passed.
- Prisma schema validation: passed.
- Nest dependency initialization and route registration: passed with the admin university workflow registered; OpenAPI now contains 50 paths.
- Live HTTP verification: health `200`, PostgreSQL readiness `200`, public universities `200`, unauthenticated student dashboard `401`, unauthenticated admin dashboard `401`.
- Disposable PostgreSQL migration and seed execution: not run; no disposable database was provisioned during this execution.
