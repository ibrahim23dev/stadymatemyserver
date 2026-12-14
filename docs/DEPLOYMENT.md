# Deployment

## Local

1. Copy `.env.example` to `.env` and replace the access-token secret.
2. Run `docker compose up -d postgres`.
3. Run `pnpm install`, `pnpm prisma:generate`, `pnpm prisma:deploy`, and `pnpm prisma:seed`.
4. Run `pnpm start:dev`.

## Production

- Use PostgreSQL 17 with encrypted connections, managed backups and a least-privilege role.
- Store secrets in the deployment platform, never source control.
- Keep `SWAGGER_ENABLED=false` unless documentation access is intentionally controlled.
- Run `pnpm prisma:deploy` as a release step, then `pnpm start:prod` after a successful build.
- Private durable storage is required before document uploads can be enabled. No document upload endpoint is currently enabled.
- A real email transport is required before password recovery or verification delivery can be enabled.

Use the hosting provider's PostgreSQL backup tooling or `pg_dump`/`pg_restore`, and rehearse restoration against a non-production database.
