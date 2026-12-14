# Architecture

StudyMate is a NestJS modular monolith. Controllers define HTTP contracts, feature services own business rules, and `PrismaService` is the shared PostgreSQL boundary. Public catalog, authentication, student (`/me`), administrative (`/admin`), public-form and health APIs are separate modules.

Access tokens are short-lived JWTs. Refresh tokens are random opaque values; only SHA-256 hashes are persisted. Protected requests reload account state, so suspended or deleted accounts lose access immediately. Student services derive ownership from the authenticated token and never accept a user ID from request bodies.

Public registration explicitly writes the `STUDENT` role. `/me/*` requires both a valid JWT and `STUDENT`; `/admin/*` requires both a valid JWT and `ADMIN`. The shared login endpoint identifies the account role from PostgreSQL and returns it in the authenticated user payload. Administrative accounts are provisioned through the controlled database/bootstrap process, never public registration.

Public catalog queries require published, non-deleted records. Administrative expansion should reuse catalog domain services instead of duplicating public/admin business rules.

Universities are authored through `/admin/universities`. New records default to draft. Publishing validates the linked destination, while deletion is a safe archive that unpublishes the university and dependent programs/scholarships without destroying application history. Public university APIs expose only published, non-archived universities whose linked destination is also public-eligible.
