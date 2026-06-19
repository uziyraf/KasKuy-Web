# Current Backend Status — KasKuy-Web

Last updated: 2026-06-19

## Current direction

KasKuy-Web is currently a private/personal POS application. The active backend priority is simple cashier login, not public SaaS or multi-store authentication.

## Existing Supabase setup

The project uses Supabase/PostgreSQL as the intended backend foundation.

Known current dependencies from `package.json` include:

- `@supabase/supabase-js`
- `@supabase/ssr`
- Next.js App Router
- TypeScript

## Existing migrations/status observed

A finance migration exists:

- `supabase/migrations/20240614000001_create_financial_infrastructure.sql`

Observed finance infrastructure includes:

- `financial_accounts`
- `financial_entries`
- `activity_logs`
- `create_financial_transaction` RPC
- `create_wallet` RPC

Important caveat:

- The finance migration provides useful backend foundation, but it does not complete cashier login, inventory, or POS transaction backend.
- Existing RLS/security assumptions should be reviewed before production use.

## Current generated types status

`types/database.types.ts` has been observed as a placeholder, not a complete generated Supabase type file.

Types should be generated after migrations are finalized:

```bash
supabase gen types typescript --local > types/database.types.ts
```

## Current auth infrastructure (implemented)

The following cashier auth pieces have been implemented:

- `cashier_accounts` table with hashed PIN storage
- `cashier_auth_sessions` table for session token tracking (server-side)
- PIN hashing using Node.js `crypto.scrypt` (N=16384, r=8, p=1)
- Server-side PIN validation in login action
- Cashier session cookie (`kas_session`, httpOnly, sameSite lax, 12h expiry)
- Protected dashboard routes via `requireActiveCashier()` in layout
- Login route with code + PIN form at `app/(auth)/login`
- Logout route at `/logout` that revokes session and clears cookie
- Active cashier display in topbar
- `getActiveCashier()` / `requireActiveCashier()` helpers in `lib/auth/cashier-session.ts`
- `hashPin()` / `verifyPin()` helpers in `lib/auth/pin.ts`
- Server-only admin client in `lib/supabase/admin.ts` (uses `SUPABASE_SERVICE_ROLE_KEY`)
- Development seed cashier (KASIR01 / 123456)

## Migration sequence

Migrations must be applied in order:

1. `20240614000001_create_financial_infrastructure.sql` (existing)
2. `20240614000002_create_cashier_auth.sql` (cashier auth)

## Missing POS/inventory backend

The following business backend areas are not complete yet:

- `products`
- `categories`
- `stock_movements`
- `transactions`
- `transaction_items`
- POS transaction RPC such as `create_pos_transaction`
- transaction rollback on insufficient stock
- cashier-linked activity logging

## Dummy/local data still in use

The UI is still frontend-heavy in several areas:

- dashboard data uses dummy data in `lib/data/dashboard.ts`;
- cashier/POS page has large client-side dummy/local state;
- finance UI is not fully connected to real finance RPC/data yet;
- inventory/assets UI still uses dummy data and client-side filtering/sorting.

Do not claim these pages are fully backend-connected until their data paths are replaced with Supabase queries/RPC and verified.

## Future backend expansion

Future phases may include:

- Supabase Auth;
- `profiles`;
- `stores`;
- `store_members`;
- multi-store onboarding;
- tenant-safe RLS;
- customer/supplier/debt backend;
- real AI insights from operational data.

These are not current blocking foundations for the simple cashier login phase.
