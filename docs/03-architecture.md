# Architecture — Kaskuy Web

## 1. Architectural style

Kaskuy menggunakan **modular monolith** di dalam satu aplikasi Next.js. Pilihan ini menjaga deployment tetap sederhana, tetapi memisahkan domain agar business logic tidak bercampur.

Prinsip:

- UI tidak mengetahui detail database;
- route handler tipis;
- service/domain menyimpan business rules;
- repository/query layer menyimpan akses data;
- database transaction menjadi boundary konsistensi;
- AI terpisah dari transaction path;
- tenant/store isolation diterapkan di server.

## 2. System context

```mermaid
flowchart LR
    U[Owner / Kasir] --> W[Kaskuy Web]
    W --> DB[(PostgreSQL via Supabase)]
    W --> FS[Supabase Storage]
    W --> EM[Email Provider]
    W --> AI[Optional AI Provider]
    W --> PDF[PDF Generator]
```

Integrasi eksternal dibuat melalui adapter agar provider dapat diganti.

## 3. Logical layers

```text
Presentation Layer
├── React Server Components
├── Client Components
├── Forms
└── Route Handlers

Application Layer
├── Use Cases
├── Services
├── Authorization
└── Transaction Orchestration

Domain Layer
├── Entities/Types
├── Business Rules
├── Domain Errors
└── Calculation Policies

Infrastructure Layer
├── Supabase Data Access
├── Auth Adapter (Supabase Auth)
├── Storage Adapter (Supabase Storage)
├── Email Adapter
├── AI Adapter
└── PDF Adapter
```

Dependency direction:

```text
Presentation → Application → Domain
Infrastructure → Application/Domain contracts
```

Domain tidak boleh mengimpor React, Next.js request, atau Supabase client secara langsung.

## 4. Recommended module structure

```text
domains/
├── products/
│   ├── product.schema.ts
│   ├── product.types.ts
│   ├── product.service.ts
│   ├── product.repository.ts
│   └── product.errors.ts
├── inventory/
├── transactions/
├── finance/
├── debts/
├── reports/
└── ai/
```

Repository interface boleh dihilangkan jika project masih kecil, tetapi query database tetap tidak boleh tersebar di komponen UI.

## 5. Request flow

Contoh create transaction:

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route Handler
    participant A as Auth/Authorization
    participant V as Validator
    participant S as Transaction Service
    participant P as Supabase RPC
    participant D as Database

    C->>R: POST transaction payload
    R->>A: validate session/store
    A-->>R: user + store context
    R->>V: parse payload
    V-->>R: validated command
    R->>S: createTransaction(command, context)
    S->>P: call PostgreSQL function (RPC)
    P->>D: create transaction header/items
    P->>D: update stock + movement
    P->>D: update account + financial entry
    P->>D: create activity log
    D-->>P: success
    P-->>S: result
    S-->>R: result
    R-->>C: normalized response
```

## 6. Transaction engine

Gunakan satu transaction engine melalui PostgreSQL RPC dengan beberapa mode:

- `GOODS` — produk fisik, stok berkurang;
- `FUEL` — quantity desimal, stok liter berkurang;
- `TOPUP` — tidak mengubah stok fisik;
- `TRANSFER` — tidak mengubah stok fisik.

Perbedaan ditangani oleh policy/strategy, bukan route terpisah dengan logic yang diduplikasi.

Contoh kontrak konseptual:

```ts
interface TransactionPolicy {
  validate(command: CreateTransactionCommand): Promise<void>;
  calculate(command: CreateTransactionCommand): TransactionTotals;
  shouldAffectStock(): boolean;
}
```

## 7. Inventory architecture

Sumber data:

- `products.current_stock`: cache/current balance untuk read cepat;
- `stock_movements`: immutable ledger perubahan stok.

Aturan:

- setiap perubahan `current_stock` wajib mempunyai movement;
- perubahan stok dilakukan hanya melalui inventory service;
- stock movement lama tidak boleh diedit diam-diam;
- koreksi menggunakan movement adjustment baru;
- stok tidak boleh negatif kecuali fitur backorder secara eksplisit dibuat.

## 8. Finance architecture

Sumber data:

- `financial_accounts.current_balance`: current balance untuk read cepat;
- `financial_entries`: ledger mutasi saldo.

Aturan:

- setiap perubahan saldo wajib mempunyai financial entry;
- transaksi penjualan tidak boleh mempercayai total dari client;
- harga dan biaya dihitung ulang di server;
- refund/reversal memakai entry baru, bukan menghapus histori;
- nilai inventory bukan kas dan harus ditampilkan terpisah.

Kaskuy versi awal belum menerapkan double-entry accounting penuh, tetapi ledger harus cukup auditable.

## 9. Authentication and authorization

### Current Auth Direction

KasKuy-Web is currently a private/personal POS application. The current auth direction is **simple cashier session auth**, not full Supabase Auth.

Immediate auth foundation:

- cashier logs in with `code` or username plus PIN;
- PIN validation happens server-side only;
- PIN is stored only as a hash in `cashier_accounts.pin_hash`;
- `pin_hash` is never sent to the client;
- a cashier session cookie protects dashboard routes;
- `cashier_id` becomes the identity used later for transactions and activity logs.

This current phase does not include public registration, email verification, reset password, profiles, stores, store members, or multi-store onboarding.

### Future Auth Direction

Supabase Auth can be introduced later if KasKuy-Web becomes multi-user, multi-store, or public-facing.

Future-phase ideas:

- Autentikasi menggunakan Supabase Auth (`auth.users`).
- Profil aplikasi berada di `public.profiles` dengan primary key referensi `auth.users.id`.
- Session diverifikasi server-side melalui `@supabase/ssr` server client.
- Route dashboard dilindungi oleh proxy/middleware yang memverifikasi session.
- Jangan menggunakan package usang seperti `@supabase/auth-helpers-nextjs`, `createMiddlewareClient`, atau `createServerComponentClient`.

### Current authorization

Current authorization is intentionally simple:

```ts
type CashierRequestContext = {
  cashierId: string;
  cashierCode: string;
  cashierName: string;
};
```

Protected dashboard routes should be accessible only when a valid cashier session exists.

### Future authorization

Role-based store authorization can be added later when Supabase Auth and store membership are introduced.

Future role minimum:

- `OWNER`: semua akses toko;
- `CASHIER`: transaksi kasir dan akses terbatas.

Future server context:

```ts
type RequestContext = {
  userId: string;
  storeId: string;
  role: "OWNER" | "CASHIER";
};
```

Jangan membangun context dari input client.

## 10. API conventions

Gunakan resource plural:

```text
GET    /api/products
POST   /api/products
GET    /api/products/:id
PATCH  /api/products/:id
DELETE /api/products/:id

POST   /api/transactions
GET    /api/transactions
GET    /api/transactions/:id

POST   /api/stocks/movements
GET    /api/stocks/movements
```

Jika App Router tidak mendukung pola literal di atas dalam satu file, gunakan nested route segment sesuai aturan Next.js yang terpasang.

Status HTTP minimum:

- `200` success;
- `201` created;
- `204` no content;
- `400` invalid request;
- `401` unauthenticated;
- `403` unauthorized;
- `404` not found within current store;
- `409` conflict/insufficient stock/duplicate;
- `422` semantic validation bila digunakan secara konsisten;
- `500` unexpected server error.

## 11. Error architecture

Domain error mempunyai code stabil:

```text
VALIDATION_ERROR
UNAUTHENTICATED
FORBIDDEN
NOT_FOUND
DUPLICATE_SKU
INSUFFICIENT_STOCK
INVALID_PAYMENT
ACCOUNT_BALANCE_CONFLICT
DATA_RESET_CONFIRMATION_INVALID
INTERNAL_ERROR
```

Client menerima pesan aman. Detail stack disimpan pada server log.

## 12. Read model and dashboard

Dashboard tidak menjalankan query besar dari client. Buat query/service ringkasan:

- omzet hari ini;
- jumlah transaksi hari ini;
- status stok;
- saldo akun;
- nilai modal inventory;
- potensi nilai jual;
- insight AI aktif;
- activity log terbaru.

Gunakan aggregate query dan index yang sesuai. Hindari mengambil seluruh transaksi hanya untuk menjumlahkan di browser.

## 13. AI architecture

Pipeline:

```mermaid
flowchart LR
    T[(Transactions)] --> AGG[Aggregation]
    E[(Expenses)] --> AGG
    S[(Stock)] --> AGG
    AGG --> ALG[Deterministic Analytics]
    ALG --> INS[(AI Insights)]
    ALG --> LLM[Optional Text Summarizer]
    LLM --> INS
    INS --> UI[AI Advisor UI]
```

Tahapan implementasi:

1. Rule-based low stock dan slow moving.
2. Moving average demand forecast.
3. Statistical anomaly detection.
4. Market basket analysis.
5. Optional LLM summary.

AI provider failure tidak boleh menggagalkan transaksi kasir.

## 14. Reports architecture

- Laporan dibangun dari server-side query.
- Filter periode divalidasi.
- Export PDF memakai snapshot data pada waktu generate.
- Laporan mencantumkan profil toko, periode, generated time, dan pembuat.
- Untuk dataset besar, gunakan pagination/batching atau background job pada fase lanjut.

## 15. Reset data architecture

Reset data adalah destructive use case terpisah:

1. verify owner role;
2. re-authenticate;
3. validate typed confirmation;
4. optional export/backup;
5. execute scoped deletion in transaction;
6. preserve user/store profile unless explicitly selected;
7. write audit record outside/alongside reset strategy.

Jangan expose raw "delete all" endpoint tanpa proteksi.

## 16. Testing strategy

### Unit tests

- money calculation;
- transaction totals;
- stock policy;
- fuel decimal quantity;
- low stock status;
- anomaly threshold;
- bundling metric.

### Integration tests

- create sale atomically via RPC;
- rollback when stock insufficient;
- store isolation;
- debt partial payment;
- reset data protection.

### UI tests

- cashier happy path;
- form validation;
- responsive dashboard;
- error and loading states.

## 17. Observability

Minimum:

- structured server log;
- request/error correlation ID jika tersedia;
- activity log untuk tindakan bisnis;
- jangan menyimpan password, token, atau data sensitif di log.

Activity log bukan pengganti server error log.

## 18. Deployment constraints

- production menggunakan PostgreSQL terkelola via Supabase;
- migration dijalankan secara terkontrol via Supabase CLI;
- environment variable tervalidasi saat startup/build sesuai kebutuhan;
- upload gambar memakai Supabase Storage, bukan filesystem ephemeral;
- build tidak boleh membutuhkan secret yang hanya tersedia saat runtime kecuali platform mendukung.
