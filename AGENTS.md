# AGENTS.md — KasKuy-Web Current Agent Rules

## 1. Current active direction

KasKuy-Web is currently a **private/personal POS application**, not a public SaaS.

The active implementation direction is:

1. simple cashier login;
2. cashier PIN validation;
3. cashier session cookie;
4. protected dashboard routes;
5. cashier identity for future transactions and activity logs.

`docs/plans/004-simple-cashier-login-foundation.md` is the active auth/foundation plan for the current phase.

## 2. Required reading before coding

Before editing application code, database migrations, or documentation, read the relevant docs first:

1. `AGENTS.md`
2. `docs/routes.md`
3. `docs/current-backend-status.md`
4. `docs/plans/004-simple-cashier-login-foundation.md`
5. `docs/02-ui-guidelines.md` if UI is affected
6. `docs/03-architecture.md` if architecture is affected
7. `docs/04-database.md` and `docs/05-erd.md` if database design is affected

If documents conflict, the latest user request and this file take priority.

## 3. Current auth rules

For the immediate implementation phase, do **not** implement these unless explicitly requested later:

- full Supabase Auth flow;
- public registration;
- email verification/reset password;
- `profiles` foundation;
- `stores` foundation;
- `store_members` foundation;
- multi-store onboarding;
- complex tenant role management.

These can remain documented as future-phase ideas only.

## 4. Cashier login security rules

- Never store PIN values in plaintext.
- PIN validation must happen server-side.
- Never send `pin_hash` to the client.
- Do not expose service-role or secret keys to client code.
- Cashier session cookies must be validated server-side before protected pages are shown.
- `cashier_id` should be treated as the future identity link for transactions and activity logs.

## 5. Change discipline

- Do not perform large unrelated refactors.
- During auth documentation work, do not change cashier, finance, inventory, AI, or dashboard UI.
- Do not edit database migrations unless the task explicitly asks for migration work.
- Preserve useful long-term architecture as future scope instead of deleting it.
- Report any lint/typecheck/build command that was not run.
