# ERD Documentation — Kaskuy Web

## 1. Purpose

ERD ini menggambarkan hubungan data utama Kaskuy Web. Detail tipe data, constraint, index, dan aturan transaksi terdapat pada `docs/04-database.md`.

KasKuy-Web saat ini berada pada **private app mode**. Diagram current minimal di bawah adalah scope aktif. Diagram multi-store setelahnya adalah future target.

## 2. Current Minimal ERD — Private App Mode

```mermaid
erDiagram
    CASHIER_ACCOUNTS ||--o{ CASHIER_SESSIONS : opens
    CASHIER_ACCOUNTS ||--o{ TRANSACTIONS : creates_future
    CASHIER_ACCOUNTS ||--o{ ACTIVITY_LOGS : performs_future

    FINANCIAL_ACCOUNTS ||--o{ FINANCIAL_ENTRIES : changes
    FINANCIAL_ACCOUNTS ||--o{ TRANSACTIONS : receives_future
    TRANSACTIONS ||--o{ TRANSACTION_ITEMS : contains_future
    PRODUCTS ||--o{ TRANSACTION_ITEMS : referenced_by_future
    PRODUCTS ||--o{ STOCK_MOVEMENTS : moves_future
```

Current active auth scope:

- `cashier_accounts` stores local cashier identity with hashed PIN;
- `cashier_sessions` may be used for shift/session tracking;
- `transactions.cashier_id` is planned for future transaction implementation;
- `activity_logs.cashier_id` is planned for future cashier audit trails;
- `profiles`, `stores`, and `store_members` are not current blocking foundation.

## 3. Future Target ERD — Multi-Store Mode

```mermaid
erDiagram
    PROFILES ||--o{ STORE_MEMBERS : joins
    STORES ||--o{ STORE_MEMBERS : has

    STORES ||--o{ CATEGORIES : owns
    STORES ||--o{ PRODUCTS : owns
    CATEGORIES o|--o{ PRODUCTS : classifies

    STORES ||--o{ CUSTOMERS : owns
    STORES ||--o{ SUPPLIERS : owns
    STORES ||--o{ FINANCIAL_ACCOUNTS : owns

    STORES ||--o{ TRANSACTIONS : records
    CUSTOMERS o|--o{ TRANSACTIONS : makes
    FINANCIAL_ACCOUNTS ||--o{ TRANSACTIONS : receives
    PROFILES ||--o{ TRANSACTIONS : creates

    TRANSACTIONS ||--|{ TRANSACTION_ITEMS : contains
    PRODUCTS o|--o{ TRANSACTION_ITEMS : referenced_by

    STORES ||--o{ STOCK_MOVEMENTS : records
    PRODUCTS ||--o{ STOCK_MOVEMENTS : moves
    TRANSACTIONS o|--o{ STOCK_MOVEMENTS : causes
    SUPPLIERS o|--o{ STOCK_MOVEMENTS : supplies
    PROFILES ||--o{ STOCK_MOVEMENTS : creates

    STORES ||--o{ EXPENSES : records
    FINANCIAL_ACCOUNTS ||--o{ EXPENSES : pays
    PROFILES ||--o{ EXPENSES : creates

    STORES ||--o{ FINANCIAL_ENTRIES : records
    FINANCIAL_ACCOUNTS ||--o{ FINANCIAL_ENTRIES : changes
    TRANSACTIONS o|--o{ FINANCIAL_ENTRIES : generates
    EXPENSES o|--o{ FINANCIAL_ENTRIES : generates
    PROFILES ||--o{ FINANCIAL_ENTRIES : creates

    STORES ||--o{ DEBTS : owns
    CUSTOMERS o|--o{ DEBTS : owes
    SUPPLIERS o|--o{ DEBTS : is_owed
    TRANSACTIONS o|--o{ DEBTS : creates
    PROFILES ||--o{ DEBTS : creates

    DEBTS ||--o{ DEBT_PAYMENTS : receives
    FINANCIAL_ACCOUNTS ||--o{ DEBT_PAYMENTS : uses
    PROFILES ||--o{ DEBT_PAYMENTS : creates
    DEBT_PAYMENTS o|--o{ FINANCIAL_ENTRIES : generates

    STORES ||--o{ AI_INSIGHTS : receives
    STORES ||--o{ ACTIVITY_LOGS : records
    PROFILES o|--o{ ACTIVITY_LOGS : performs
```

## 3. Entity responsibility

| Entity | Responsibility |
|--------|----------------|
| Profiles | identitas pengguna (referensi auth.users) |
| Stores | profil dan ruang data bisnis |
| Store Members | membership dan role pengguna dalam toko |
| Categories | pengelompokan produk |
| Products | master barang, bensin, atau layanan |
| Transactions | header transaksi kasir |
| Transaction Items | snapshot item dan perhitungan transaksi |
| Stock Movements | ledger perubahan stok |
| Financial Accounts | tempat saldo kas/bank/QRIS/e-wallet |
| Financial Entries | ledger perubahan saldo |
| Expenses | detail pengeluaran operasional |
| Customers | pihak piutang atau pelanggan transaksi |
| Suppliers | pihak utang atau pemasok stok |
| Debts | utang toko atau piutang pelanggan |
| Debt Payments | cicilan/pelunasan utang-piutang |
| AI Insights | hasil forecasting/anomali/bundling |
| Activity Logs | audit aktivitas bisnis pengguna |

## 4. Transaction consistency diagram

```mermaid
flowchart TD
    A[Validated Transaction Command] --> B{Transaction Type}
    B -->|Goods/Fuel| C[Validate Product and Stock]
    B -->|Topup/Transfer| D[Validate Service Data]
    C --> E[Calculate Totals Server-side]
    D --> E
    E --> F[Begin DB Transaction]
    F --> G[Create Transaction]
    G --> H[Create Transaction Items]
    H --> I{Affects Stock?}
    I -->|Yes| J[Update Product Stock]
    J --> K[Create Stock Movements]
    I -->|No| L[Skip Stock Mutation]
    K --> M[Update Financial Account]
    L --> M
    M --> N[Create Financial Entry]
    N --> O{Paid in Full?}
    O -->|No| P[Create Debt/Receivable]
    O -->|Yes| Q[Create Activity Log]
    P --> Q
    Q --> R[Commit]
    R --> S[Return Receipt]
```

Seluruh node setelah `Begin DB Transaction` harus rollback jika ada satu kegagalan.

## 5. Inventory ledger rule

```mermaid
flowchart LR
    IN[Stock In / Purchase] --> SM[(Stock Movements)]
    SALE[Sale] --> SM
    DMG[Damaged / Expired] --> SM
    ADJ[Adjustment] --> SM
    SM --> BAL[Products.current_stock]
```

`products.current_stock` adalah saldo saat ini. `stock_movements` adalah histori audit. Keduanya harus diubah dalam transaksi database yang sama.

## 6. Financial ledger rule

```mermaid
flowchart LR
    TRX[Sales] --> FE[(Financial Entries)]
    EXP[Expenses] --> FE
    DP[Debt Payments] --> FE
    REF[Refund/Adjustment] --> FE
    FE --> AB[Financial Accounts.current_balance]
```

Saldo akun tidak boleh berubah tanpa financial entry.

## 7. Tenant/store isolation

```mermaid
flowchart TD
    SESSION[Authenticated Session] --> MEMBER[Store Membership]
    MEMBER --> CONTEXT[Server Store Context]
    CONTEXT --> QUERY[All Business Queries]
    QUERY --> FILTER[WHERE store_id = context.storeId]
```

`store_id` dari body atau query client tidak boleh dipercaya sebagai sumber otorisasi.

## 8. AI data flow

```mermaid
flowchart LR
    T[(Transactions)] --> A[Aggregations]
    TI[(Transaction Items)] --> A
    S[(Stock Movements)] --> A
    E[(Expenses)] --> A
    A --> F[Forecasting]
    A --> X[Anomaly Detection]
    A --> B[Bundling Analysis]
    F --> I[(AI Insights)]
    X --> I
    B --> I
    I --> D[Dashboard / AI Advisor]
```

AI Insights hanya membaca data operasional dan menghasilkan rekomendasi. Insight tidak langsung mengubah transaksi, stok, atau saldo.

## 9. Data lifecycle notes

- Product: soft delete.
- Transaction: immutable; koreksi dengan cancel/refund.
- Stock movement: append-only.
- Financial entry: append-only.
- Debt payment: append-only; pembatalan memakai reversal yang dapat diaudit.
- AI insight: dapat kedaluwarsa atau diganti insight baru.
- Activity log: dipertahankan sesuai kebijakan retensi.

## 10. ERD update rule

Setiap penambahan atau perubahan tabel/relasi wajib memperbarui:

1. migration SQL;
2. `docs/04-database.md`;
3. dokumen ini;
4. test terkait integritas relasi dan tenant isolation.
