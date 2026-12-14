# API coverage

Status reflects registered code as of 2026-12-14. `Implemented` means a real handler and service/database operation exists; it does not imply complete production verification.

| Area | Operations | Access | Status | Tests |
|---|---|---|---|---|
| Auth | register, login, refresh, logout | Public | Implemented | Pending |
| Auth | me, logout-all, change-password | Authenticated | Implemented | Pending |
| Auth | forgot/reset password, verify/resend email | Mixed | Pending | Pending |
| Universities | list, detail | Public | Implemented | Pending |
| Destinations | list, detail | Public | Implemented | Pending |
| Programs | list, detail, university programs | Public | Implemented | Pending |
| Scholarships | list, detail | Public | Implemented | Pending |
| FAQ/site content | public reads | Public | Implemented | Pending |
| Public forms | contact, consultation request | Public | Implemented | Pending |
| Student | dashboard, profile | Student | Implemented | Pending |
| Saved universities | list, save, remove | Student | Implemented | Pending |
| Applications | create/list/detail/edit/delete draft, submit, withdraw | Student | Implemented (basic workflow) | Pending |
| Notifications | list, unread count, read, read-all | Student | Implemented | Pending |
| Consultations | create/list | Student | Implemented | Pending |
| Health | live, ready | Public/infrastructure | Implemented | Pending |
| Admin dashboard | overview | Admin | Implemented | Pending |
| Admin students | list, detail, status, applications | Admin | Implemented (core) | Pending |
| Admin applications | list, detail, validated status change | Admin | Implemented (core) | Pending |
| Admin enquiries/consultations | list | Admin | Implemented (read-only) | Pending |
| Admin universities | list, detail, create, update, publish, unpublish, archive, restore | Admin | Implemented | Pending |
| Faculties/intakes/requirements | public and admin CRUD | Mixed | Pending | Pending |
| Documents | student/admin operations | Mixed | Pending | Pending |
| Messaging/activity | student/admin operations | Mixed | Pending | Pending |
| Admin | dashboard, catalog, applications, users, enquiries | Admin | Pending | Pending |
| Audit logs | list/detail and append-only recording | Admin | Pending | Pending |
