# KasKuy-Web Implementation Plan

## Current Scope Update — 2026-06-19

KasKuy-Web is currently a **private/personal POS app**, not a public SaaS.

Immediate implementation priority:

* simple cashier login
* cashier session cookie
* protected dashboard routes
* cashier identity for future transactions and activity logs
* `cashier_accounts` with hashed PIN validation handled server-side

> [!IMPORTANT]
> The previous multi-store foundation remains useful as future expansion, but it is superseded for the current phase by `docs/plans/004-simple-cashier-login-foundation.md`.

Do **not** implement full Supabase Auth, public registration, `profiles`, `stores`, `store_members`, multi-store onboarding, or complex tenant RLS unless explicitly requested later.

# Goal

Turn KasKuy-Web from a frontend-heavy prototype into a secure, Supabase-backed POS and business management application for Indonesian UMKM.

The first focus is not adding new features. The first current focus is building a reliable simple private-app auth foundation:

* cashier login
* hashed PIN validation
* cashier session
* protected dashboard routes
* cashier identity for future transactions

Future expansion may include:

* Supabase Auth
* store ownership
* store membership
* tenant-safe RLS
* type-safe Supabase access

# Current State Summary

The project already has a broad UI prototype:

* main dashboard
* cashier/POS dashboard
* service cards for barang, top up/transfer, PPOB, and bensin
* finance overview
* wallet UI
* inventory/assets UI
* AI insights UI
* settings UI

However, much of the data is still dummy data or local state.

Supabase integration has started, mainly around finance:

* financial_accounts
* financial_entries
* activity_logs
* create_financial_transaction RPC
* create_wallet RPC

Missing core backend foundation:

* profiles
* stores
* store_members
* products
* categories
* transactions
* transaction_items
* stock_movements
* customers
* suppliers
* debts
* debt_payments
* real AI insights

The next implementation must focus on the missing foundation.

# Future Phase — Multi-Store Auth Foundation

> [!WARNING]
> This phase is **not** the immediate implementation priority.
> It is preserved as future expansion after the private cashier login foundation is stable.

## Objective

Create the backend foundation needed for secure multi-store usage if KasKuy-Web later becomes a multi-user or multi-store application.

## Deliverables

### 1. Database migration

Create a Supabase migration for:

* profiles
* stores
* store_members

Required columns:

profiles:

* id uuid primary key references auth.users(id)
* full_name text
* avatar_url text
* created_at timestamptz
* updated_at timestamptz

stores:

* id uuid primary key
* name text not null
* slug text unique
* owner_id uuid references auth.users(id)
* created_at timestamptz
* updated_at timestamptz

store_members:

* id uuid primary key
* store_id uuid references stores(id)
* user_id uuid references auth.users(id)
* role text
* created_at timestamptz
* unique(store_id, user_id)

Allowed roles:

* owner
* admin
* cashier
* viewer

### 2. RLS policies

Enable RLS for:

* profiles
* stores
* store_members

Rules:

profiles:

* user can read own profile
* user can update own profile
* user can insert own profile

stores:

* user can read stores where they are a member
* owner/admin can update store
* authenticated user can create a store
* store creation must also create store_members owner entry through safe function or server action

store_members:

* user can read members of stores they belong to
* owner/admin can manage members
* user cannot arbitrarily add themselves to another store

### 3. Helper SQL functions

Create helper functions if useful:

* is_store_member(store_id uuid)
* has_store_role(store_id uuid, roles text[])

These functions should use auth.uid() and store_members.

### 4. Supabase query helpers

Create:

lib/queries/stores.ts

Suggested functions:

* getUserStores()
* getActiveStore()
* getStoreById(storeId)
* getStoreMembers(storeId)

Create:

lib/actions/stores.ts

Suggested actions:

* createStore(input)
* updateStore(input)
* switchActiveStore(storeId), if active store persistence is needed

### 5. Route protection

Ensure dashboard routes require login.

Protected routes:

* /dashboard
* /kasir
* /keuangan
* /manajemen-toko
* /pengaturan
* /wawasan-ai

Expected behavior:

* not logged in -> redirect to login
* logged in without store -> redirect to onboarding
* logged in with store -> continue to dashboard

### 6. Onboarding route

Create or prepare a simple onboarding flow:

* user enters store name
* system creates store
* system creates store_members row with role owner
* user continues to dashboard

Suggested route:

/onboarding

### 7. Type generation

After migrations are ready, generate Supabase database types:

supabase gen types typescript --project-id YOUR_PROJECT_ID > types/database.types.ts

If project id is unavailable, keep the placeholder but add a clear TODO.

# Phase 1 Acceptance Criteria

Phase 1 is done when:

* authenticated user can create a store
* store owner is recorded in store_members
* user can only read stores they belong to
* dashboard routes are protected
* logged-out users cannot access dashboard pages
* RLS does not use broad USING (true) policies for business data
* Supabase client is typed or ready to be typed
* npm run typecheck passes
* npm run lint passes

# Phase 2 — Inventory Foundation

Do not start this until Phase 1 is stable.

## Objective

Create real product and stock infrastructure.

## Tables

* categories
* products
* stock_movements

## Rules

* every row must have store_id
* product stock movement must be recorded in stock_movements
* current_stock may exist as a cache but stock_movements is the historical source
* RLS must use store membership

# Phase 3 — POS Transaction Engine

Do not start this until Phase 1 and Phase 2 are stable.

## Objective

Create an atomic POS backend.

## Tables

* transactions
* transaction_items

## RPC

Create RPC:

* create_pos_transaction

The RPC must:

* create transaction
* create transaction items
* reduce stock when service_type is barang
* create stock_movements
* create financial_entries
* create activity_logs
* fail if stock is insufficient
* fail if user is not a store member
* run atomically

# Phase 4 — Connect Cashier UI to Backend

Do not start this until Phase 3 is stable.

## Objective

Replace cashier dummy data with real Supabase data.

## Tasks

* load products from database
* submit product sale to RPC
* show success modal from RPC response
* show transaction history from database
* show cashier activity from activity_logs
* show daily summary from transactions and financial_entries

# Phase 5 — Finance Completion

## Objective

Complete finance backend and UI connection.

## Tasks

* connect wallet list to financial_accounts
* connect income/expense dialogs to RPC
* create transfer between financial accounts
* show financial activity from financial_entries
* ensure all finance data is store-scoped

# Phase 6 — Refactor Cashier Page

## Objective

Break the large cashier page into smaller maintainable components.

Suggested files:

components/kasir/CashierDashboard.tsx
components/kasir/CashierServiceCards.tsx
components/kasir/CashierActivity.tsx
components/kasir/CashierPerformance.tsx
components/kasir/CashierMonitoring.tsx
components/kasir/TransactionSuccessModal.tsx
components/kasir/forms/ProductSaleForm.tsx
components/kasir/forms/FuelSaleForm.tsx
components/kasir/forms/TopupTransferForm.tsx

Do not do this as a massive rewrite. Extract components gradually after backend contracts are clear.

# Phase 7 — Reports, Debts, AI Insights

Only after core POS, inventory, finance, and auth are stable.

## Later Features

* PDF reports
* customer/supplier management
* debts and debt payments
* AI insights based on real data
* demand forecasting
* anomaly detection
* export reports
* automated tests

# General Implementation Rules

For every task:

1. Understand the current files before editing.
2. Make minimal changes.
3. Preserve UI style.
4. Add or update database migrations when schema changes.
5. Keep RLS secure.
6. Keep business logic out of client components when possible.
7. Avoid adding dummy data to page files.
8. Run typecheck and lint.
9. Summarize changed files and manual test steps.
