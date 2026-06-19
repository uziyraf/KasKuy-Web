# Database Documentation — Kaskuy Web

## 0. Current private-app schema direction

KasKuy-Web is currently a private/personal POS application. The immediate database foundation is simple cashier identity, not public SaaS user management.

Current auth-related tables:

### `cashier_accounts`

```sql
id uuid primary key default gen_random_uuid()
code text not null unique
name text not null
pin_hash text not null
is_active boolean not null default true
created_at timestamptz not null default now()
updated_at timestamptz not null default now()
```

Rules:

- `cashier_accounts` is not a public user/password system;
- it is a local/private cashier identity table for this POS app;
- PIN must be stored only as a secure hash;
- PIN validation must happen server-side;
- `pin_hash` must never be sent to the client;
- inactive cashiers cannot log in.

### `cashier_auth_sessions`

```sql
id uuid primary key default gen_random_uuid()
cashier_id uuid not null references cashier_accounts(id) on delete cascade
session_token_hash text not null unique
expires_at timestamptz not null
revoked_at timestamptz
created_at timestamptz not null default now()
```

Rules:

- Stores only the hash of the session token; the raw token lives in the httpOnly cookie.
- Session validation hashes the cookie token and compares to `session_token_hash`.
- Expired (`expires_at < now()`) or revoked (`revoked_at IS NOT NULL`) sessions are invalid.
- A future `cashier_sessions` table (with shift timestamps, opening/closing cash) can be added later.

Future table links for the current private-app direction:

- `transactions.cashier_id` should reference `cashier_accounts(id)` when transaction tables are implemented;
- `activity_logs.cashier_id` should reference `cashier_accounts(id)` when activity logging is connected to cashier actions.

> [!IMPORTANT]
> `profiles`, `stores`, and `store_members` are future multi-store schema ideas. They are not the current blocking foundation.

## 1. Database principles

- Database utama: PostgreSQL via Supabase.
- Data access: Supabase JS Client (`@supabase/supabase-js`).
- Transaksi bisnis atomik: PostgreSQL Function/RPC.
- Primary key: UUID (dibangkitkan via `gen_random_uuid()` atau `uuid_generate_v4()`).
- Semua timestamp disimpan dalam UTC.
- Uang: `numeric(18,2)`.
- Quantity: `numeric(18,3)` agar mendukung liter.
- Persentase/rate: `numeric` dengan presisi sesuai kebutuhan.
- Untuk current private-app phase, `cashier_id` adalah identitas operator kasir.
- Untuk future multi-store phase, semua tabel bisnis dapat memiliki `store_id`.
- Histori ledger tidak diedit atau dihapus kecuali prosedur reset yang terkontrol.
- Semua tabel pada exposed schema wajib mengaktifkan Row Level Security (RLS).
- Supabase Auth, `profiles`, `stores`, dan `store_members` adalah future expansion, bukan immediate foundation.

## 2. Enum domain

### UserRole

```text
OWNER
CASHIER
```

### ProductType

```text
GOODS
FUEL
SERVICE
```

### TransactionType

```text
GOODS
FUEL
TOPUP
TRANSFER
```

### PaymentMethod

```text
CASH
QRIS
BANK_TRANSFER
E_WALLET
CREDIT
```

### PaymentStatus

```text
PAID
PARTIAL
UNPAID
CANCELLED
REFUNDED
```

### StockMovementType

```text
PURCHASE
SALE
DAMAGED
EXPIRED
ADJUSTMENT_IN
ADJUSTMENT_OUT
RETURN_IN
RETURN_OUT
RESET
```

### FinancialEntryType

```text
INCOME
EXPENSE
TRANSFER_IN
TRANSFER_OUT
DEBT_PAYMENT
RECEIVABLE_PAYMENT
ADJUSTMENT
REFUND
```

### DebtType

```text
RECEIVABLE
PAYABLE
```

### DebtStatus

```text
UNPAID
PARTIAL
PAID
OVERDUE
CANCELLED
```

### InsightType

```text
DEMAND_FORECAST
LOW_STOCK
EXPENSE_ANOMALY
BUNDLE_RECOMMENDATION
SLOW_MOVING
PROFIT_WARNING
```

### InsightSeverity

```text
INFO
WARNING
CRITICAL
POSITIVE
```

## 3. Tables

### 3.1 profiles

Menyimpan data profil pengguna. Primary key mereferensi `auth.users.id` dari Supabase Auth.

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK, FK ke auth.users.id |
| name | varchar | required |
| avatar_url | text | nullable |
| phone | varchar | nullable |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

### 3.2 stores

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| name | varchar | required |
| logo_url | text | nullable |
| address | text | nullable |
| phone | varchar | nullable |
| receipt_footer | text | nullable |
| timezone | varchar | default `Asia/Jakarta` |
| currency | varchar | default `IDR` |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

### 3.3 store_members

Memisahkan user dan toko agar mendukung anggota/kasir serta pengembangan multi-toko.

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| user_id | uuid | FK auth.users |
| role | UserRole | required |
| is_active | boolean | default true |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Constraint:

- unique `(store_id, user_id)`.

### 3.4 categories

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| name | varchar | required |
| description | text | nullable |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Constraint:

- unique `(store_id, name)`.

### 3.5 products

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| category_id | uuid | nullable FK categories |
| sku | varchar | required |
| barcode | varchar | nullable |
| name | varchar | required |
| description | text | nullable |
| image_url | text | nullable |
| product_type | ProductType | required |
| unit | varchar | required, contoh `pcs`, `liter`, `service` |
| purchase_price | numeric(18,2) | non-negative |
| selling_price | numeric(18,2) | non-negative |
| current_stock | numeric(18,3) | nullable untuk service |
| minimum_stock | numeric(18,3) | default 0 |
| allow_decimal_quantity | boolean | true untuk fuel |
| is_active | boolean | default true |
| deleted_at | timestamptz | nullable soft delete |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Constraints:

- unique `(store_id, sku)`;
- optional unique `(store_id, barcode)` bila barcode tidak null;
- service tidak wajib memiliki current stock;
- goods umumnya quantity integer, fuel boleh desimal.

### 3.6 customers

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| name | varchar | required |
| phone | varchar | nullable |
| address | text | nullable |
| notes | text | nullable |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

### 3.7 suppliers

Struktur serupa customers dengan `store_id`, nama, telepon, alamat, dan catatan.

### 3.8 financial_accounts

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| name | varchar | required |
| account_type | varchar/enum | CASH, BANK, QRIS, E_WALLET, TOPUP_CAPITAL |
| initial_balance | numeric(18,2) | default 0 |
| current_balance | numeric(18,2) | default 0 |
| is_active | boolean | default true |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Constraint:

- unique `(store_id, name)`.

### 3.9 transactions

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| invoice_number | varchar | required |
| transaction_type | TransactionType | required |
| customer_id | uuid | nullable FK customers |
| account_id | uuid | FK financial_accounts |
| subtotal | numeric(18,2) | required |
| discount | numeric(18,2) | default 0 |
| service_fee | numeric(18,2) | default 0 |
| total | numeric(18,2) | required |
| cost_total | numeric(18,2) | required |
| profit | numeric(18,2) | required |
| payment_method | PaymentMethod | required |
| amount_paid | numeric(18,2) | required |
| change_amount | numeric(18,2) | default 0 |
| payment_status | PaymentStatus | required |
| notes | text | nullable |
| created_by | uuid | FK auth.users |
| occurred_at | timestamptz | business transaction time |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Constraint:

- unique `(store_id, invoice_number)`.

### 3.10 transaction_items

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| transaction_id | uuid | FK transactions |
| product_id | uuid | nullable FK products |
| product_name_snapshot | varchar | required |
| sku_snapshot | varchar | nullable |
| unit_snapshot | varchar | required |
| quantity | numeric(18,3) | positive |
| purchase_price | numeric(18,2) | required |
| selling_price | numeric(18,2) | required |
| discount | numeric(18,2) | default 0 |
| subtotal | numeric(18,2) | required |
| profit | numeric(18,2) | required |
| destination_reference | varchar | nullable, nomor tujuan top up/transfer |
| metadata | jsonb | nullable |
| created_at | timestamptz | required, default now() |

Snapshot menjaga laporan historis saat produk berubah.

### 3.11 stock_movements

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| product_id | uuid | FK products |
| transaction_id | uuid | nullable FK transactions |
| supplier_id | uuid | nullable FK suppliers |
| movement_type | StockMovementType | required |
| quantity | numeric(18,3) | positive absolute quantity |
| stock_before | numeric(18,3) | required |
| stock_after | numeric(18,3) | required |
| reference | varchar | nullable |
| notes | text | nullable |
| created_by | uuid | FK auth.users |
| occurred_at | timestamptz | required |
| created_at | timestamptz | required, default now() |

Movement bersifat append-only.

### 3.12 expenses

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| account_id | uuid | FK financial_accounts |
| category | varchar | required |
| description | text | required |
| amount | numeric(18,2) | positive |
| expense_date | timestamptz | required |
| receipt_url | text | nullable |
| created_by | uuid | FK auth.users |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

### 3.13 financial_entries

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| account_id | uuid | FK financial_accounts |
| transaction_id | uuid | nullable FK transactions |
| expense_id | uuid | nullable FK expenses |
| debt_payment_id | uuid | nullable FK debt_payments |
| entry_type | FinancialEntryType | required |
| amount | numeric(18,2) | positive absolute amount |
| balance_before | numeric(18,2) | required |
| balance_after | numeric(18,2) | required |
| description | text | required |
| occurred_at | timestamptz | required |
| created_by | uuid | FK auth.users |
| created_at | timestamptz | required, default now() |

Entry bersifat append-only.

### 3.14 debts

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| debt_type | DebtType | required |
| customer_id | uuid | nullable FK customers |
| supplier_id | uuid | nullable FK suppliers |
| transaction_id | uuid | nullable FK transactions |
| description | text | required |
| original_amount | numeric(18,2) | positive |
| remaining_amount | numeric(18,2) | non-negative |
| due_date | timestamptz | nullable |
| status | DebtStatus | required |
| created_by | uuid | FK auth.users |
| created_at | timestamptz | required, default now() |
| updated_at | timestamptz | required, default now() |

Rule:

- receivable menggunakan customer;
- payable menggunakan supplier;
- minimal satu pihak terkait harus tersedia.

### 3.15 debt_payments

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| debt_id | uuid | FK debts |
| account_id | uuid | FK financial_accounts |
| amount | numeric(18,2) | positive |
| payment_method | PaymentMethod | required |
| notes | text | nullable |
| paid_at | timestamptz | required |
| created_by | uuid | FK auth.users |
| created_at | timestamptz | required, default now() |

Pembayaran utang harus memperbarui remaining amount, account balance, dan financial entry dalam satu transaksi database via PostgreSQL RPC.

### 3.16 ai_insights

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| insight_type | InsightType | required |
| severity | InsightSeverity | required |
| title | varchar | required |
| description | text | required |
| confidence_score | numeric | nullable |
| algorithm_version | varchar | required |
| period_start | date | nullable |
| period_end | date | nullable |
| metadata | jsonb | nullable |
| is_read | boolean | default false |
| generated_at | timestamptz | required |
| expires_at | timestamptz | nullable |

### 3.17 activity_logs

| Column | Type | Rules |
|--------|------|-------|
| id | uuid | PK |
| store_id | uuid | FK stores |
| user_id | uuid | nullable FK auth.users |
| action | varchar | required |
| entity_type | varchar | required |
| entity_id | varchar | nullable |
| description | text | required |
| metadata | jsonb | nullable |
| created_at | timestamptz | required, default now() |

Jangan simpan password, token, atau secret dalam metadata.

## 4. Indexes

Minimum indexes:

```text
store_members(store_id, user_id) unique
categories(store_id, name) unique
products(store_id, sku) unique
products(store_id, barcode) unique where barcode is not null
products(store_id, is_active, deleted_at)
products(store_id, current_stock, minimum_stock)
transactions(store_id, occurred_at)
transactions(store_id, transaction_type, occurred_at)
transactions(store_id, payment_status)
transaction_items(transaction_id)
transaction_items(product_id)
stock_movements(store_id, product_id, occurred_at)
stock_movements(store_id, movement_type, occurred_at)
financial_entries(store_id, account_id, occurred_at)
expenses(store_id, expense_date)
debts(store_id, debt_type, status, due_date)
ai_insights(store_id, generated_at)
ai_insights(store_id, insight_type, is_read)
activity_logs(store_id, created_at)
```

## 5. Delete behavior

- Store deletion: restricted; gunakan controlled reset/deactivation.
- Category deletion: set null pada produk atau tolak bila masih digunakan, pilih satu kebijakan konsisten.
- Product deletion: soft delete.
- Transaction deletion: tidak diizinkan; gunakan cancel/refund/reversal.
- Stock movement deletion: tidak diizinkan.
- Financial entry deletion: tidak diizinkan.
- Customer/supplier deletion: soft delete atau restrict jika terkait histori.

Jangan memakai cascade delete yang dapat menghilangkan histori keuangan.

## 6. Atomic operation requirements

### Sale transaction

Dalam satu database transaction (PostgreSQL function):

1. lock/read product terbaru;
2. validasi stok;
3. hitung ulang harga dan totals;
4. create transaction;
5. create transaction items;
6. update product stocks;
7. create stock movements;
8. update financial account;
9. create financial entry;
10. create debt bila belum lunas;
11. create activity log.

### Expense

1. validate account balance policy;
2. create expense;
3. update account balance;
4. create financial entry;
5. create activity log.

### Debt payment

1. validate remaining amount;
2. create debt payment;
3. update remaining amount and status;
4. update account balance;
5. create financial entry;
6. create activity log.

## 7. Calculation rules

### Product item subtotal

```text
subtotal = quantity × selling_price - item_discount
```

### Transaction total

```text
total = sum(item subtotal) - transaction_discount + service_fee
```

### Cost and profit

```text
cost_total = sum(quantity × purchase_price)
profit = total - cost_total
```

Untuk jasa top up/transfer, `purchase_price` mewakili modal/biaya provider dan `service_fee` dapat menjadi biaya admin pelanggan.

### Inventory valuation

```text
inventory_cost_value = Σ current_stock × purchase_price
inventory_sale_value = Σ current_stock × selling_price
potential_inventory_profit = inventory_sale_value - inventory_cost_value
```

Nilai ini tidak boleh ditambahkan ke cash balance.

## 8. Concurrency notes

Transaksi kasir bersamaan dapat menyebabkan overselling. Implementasi harus:

- melakukan perubahan stok di dalam database transaction (PostgreSQL function);
- menggunakan row locking (`SELECT ... FOR UPDATE`) atau conditional update;
- memastikan stock after tidak negatif;
- menangani conflict dengan error `INSUFFICIENT_STOCK` atau retry terbatas.

Jangan hanya membaca stok lalu menguranginya di dua query terpisah tanpa proteksi.

## 9. Seed rules

Development seed harus idempotent atau aman dijalankan ulang. Jangan gunakan credential production.

Data seed minimum dijelaskan di Foundation Plan.

## 10. Schema change checklist

Setiap perubahan schema wajib:

- membuat migration baru via `supabase migration new`;
- memperbarui seed jika relevan;
- memperbarui dokumen database;
- memperbarui ERD;
- menjalankan `supabase db reset` pada local;
- menguji migration pada database kosong;
- menguji dampak data lama bila migration bukan migration pertama;
- regenerate types via `supabase gen types typescript --local > types/database.types.ts`.
