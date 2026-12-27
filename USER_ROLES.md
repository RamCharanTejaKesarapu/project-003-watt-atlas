# USER ROLES — WattAtlas (P365-003-2026-12-28)

| Role | Description | Permissions | Authentication Required |
|---|---|---|---|
| Visitor | First-time user exploring the product | Access public views and interactive client workflows | No |
| Registered User (if applicable) | Account holder with persisted state | CRUD strictly scoped to own records | Yes (session/JWT with secure HttpOnly cookies) |
| Admin (if applicable) | Operational maintainer | Read-only health/audit or RBAC-scoped moderation | Yes (MFA/RBAC enforced server-side) |

> If this project is a stateless utility or editorial showcase, only the `Visitor` role applies and no unnecessary auth infrastructure is provisioned.
