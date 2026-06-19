# Plan 001 — Foundation Kaskuy Web

> [!WARNING]
> Historical/superseded for the current auth and foundation scope.
> The active immediate direction is `004-simple-cashier-login-foundation.md`.
> Keep this document as long-term reference only; do not use it to implement full Supabase Auth, public registration, profiles, stores, or store_members in the current phase.

## Status

- **Tahap:** Historical / Superseded for current auth scope
- **Prioritas:** Reference
- **Tujuan:** Membuat fondasi stabil sebelum fitur bisnis dikembangkan.

## 1. Latar belakang

Kaskuy Web akan menangani transaksi kasir, perubahan stok, saldo, laporan, dan insight AI. Kesalahan fondasi dapat menyebabkan data stok dan keuangan tidak sinkron. Oleh karena itu, tahap foundation harus diselesaikan sebelum implementasi fitur besar.

## 2. Sasaran

Foundation dianggap berhasil jika repository memiliki:

- standar folder dan coding convention;
- design token dan komponen dasar;
- koneksi database dan migration yang valid;
- autentikasi serta store context;
- error handling dan validation pattern;
- transaction boundary untuk stok dan keuangan;
- logging aktivitas;
- test, lint, typecheck, dan build pipeline;
- seed data untuk development.

## 3. Keputusan teknologi

Gunakan teknologi yang sudah ada di repository sejauh masih sesuai. Target arsitektur:

- Next.js App Router;
- TypeScript strict;
- Tailwind CSS;
- PostgreSQL via Supabase;
- Supabase JS Client (`@supabase/supabase-js`) untuk data access;
- `@supabase/ssr` untuk autentikasi SSR/cookie;
- Supabase Auth untuk registrasi, login, logout, reset password, dan verifikasi email;
- Supabase Storage untuk upload file;
- Supabase Row Level Security untuk tenant isolation;
- PostgreSQL Function/RPC untuk transaksi bisnis atomik;
- schema validation menggunakan Zod atau library yang sudah tersedia;
- server-side authorization;
- PDF generator dipilih pada fase laporan, bukan foundation.

Jangan menaikkan major version dependency pada tahap foundation kecuali benar-benar diperlukan.

## 4. Scope foundation

### Termasuk

- audit repository;
- struktur route group;
- global layout;
- sidebar dan topbar responsif;
- UI primitives;
- database schema awal via Supabase migration;
- migration dan seed;
- autentikasi dasar via Supabase Auth;
- profil toko dasar;
- store isolation via RLS;
- activity log helper;
- error response standard;
- validation utilities;
- quality scripts.

### Tidak termasuk

- forecasting final;
- anomaly detection final;
- market basket analysis final;
- export PDF final;
- fitur multi-cabang;
- integrasi payment gateway;
- akuntansi double-entry penuh;
- real-time multi-user tingkat lanjut.

## 5. Target struktur repository

```text
app/
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── forgot-password/page.tsx
│   └── layout.tsx
├── (dashboard)/
│   ├── dashboard/page.tsx
│   ├── kasir/
│   ├── inventory/
│   ├── keuangan/
│   ├── laporan/
│   ├── ai-advisor/
│   ├── pengaturan/
│   └── layout.tsx
├── api/
│   ├── auth/
│   ├── products/
│   ├── categories/
│   ├── transactions/
│   ├── stocks/
│   ├── expenses/
│   ├── debts/
│   ├── reports/
│   ├── ai/
│   └── settings/
├── layout.tsx
└── page.tsx

components/
├── ui/
├── layout/
├── dashboard/
├── cashier/
├── inventory/
├── finance/
└── ai/

lib/
├── supabase/
│   ├── client.ts
│   ├── server.ts
│   ├── proxy.ts
│   └── admin.ts
├── validations/
├── errors/
├── money/
├── permissions/
└── utils/

domains/
├── products/
├── inventory/
├── transactions/
├── finance/
├── debts/
├── reports/
└── ai/

supabase/
├── migrations/
├── tests/
└── seed.sql

types/
tests/
```

Struktur aktual boleh dipertahankan bila setara. Jangan memindahkan file hanya demi menyamai contoh.

## 6. Tahapan pengerjaan

### Phase 0 — Repository audit

Checklist:

- [ ] Identifikasi package manager dari lockfile.
- [ ] Catat versi Next.js, React, TypeScript, dan Tailwind.
- [ ] Audit alias import.
- [ ] Audit script lint, typecheck, test, dan build.
- [ ] Audit file environment.
- [ ] Audit App Router dan route handler yang sudah ada.
- [ ] Audit komponen dan style yang sudah bisa digunakan ulang.
- [ ] Buat daftar technical debt yang menghambat foundation.

**Output:** catatan audit dan daftar perubahan minimum.

### Phase 1 — Project conventions

- [ ] Aktifkan atau pertahankan TypeScript strict.
- [ ] Tetapkan import alias konsisten.
- [ ] Tambahkan formatter/linter hanya jika belum tersedia.
- [ ] Tambahkan script `typecheck` bila belum ada.
- [ ] Buat standar response API.
- [ ] Buat standar error domain.
- [ ] Buat helper currency dan quantity.
- [ ] Buat folder validation schema.

Contoh response sukses:

```json
{
  "success": true,
  "data": {},
  "meta": null
}
```

Contoh response gagal:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim belum valid.",
    "fields": {}
  }
}
```

### Phase 2 — UI foundation

- [ ] Implementasikan font Inter.
- [ ] Buat CSS variables/design tokens.
- [ ] Buat `Button`, `Card`, `Input`, `Select`, `Badge`, `Dialog`, `Table`, `Skeleton`, dan `EmptyState`.
- [ ] Buat sidebar desktop dan navigasi mobile.
- [ ] Buat topbar.
- [ ] Pastikan state hover, focus, disabled, loading, dan error.
- [ ] Buat halaman dashboard skeleton berdasarkan konsep empat card.

**Acceptance:** Tidak ada warna atau radius utama yang hard-coded berulang di banyak file.

### Phase 3 — Database foundation

- [ ] Konfigurasi Supabase dan PostgreSQL.
- [ ] Buat schema awal melalui Supabase migration SQL sesuai `docs/04-database.md`.
- [ ] Tambahkan migration pertama via `supabase migration new`.
- [ ] Tambahkan seed development di `supabase/seed.sql`.
- [ ] Generate TypeScript types via `supabase gen types typescript --local > types/database.types.ts`.
- [ ] Tambahkan unique constraints dan indexes.
- [ ] Aktifkan RLS pada semua tabel exposed schema.

Seed minimum:

- satu pengguna development;
- satu toko;
- tiga kategori;
- beberapa produk barang;
- satu produk bensin;
- dua layanan top up/transfer;
- akun Kas Tunai dan QRIS.

### Phase 4 — Authentication dan store context

- [ ] Login via Supabase Auth.
- [ ] Register via Supabase Auth.
- [ ] Logout.
- [ ] Forgot/reset password via Supabase Auth.
- [ ] Session server-side via `@supabase/ssr`.
- [ ] Proxy/session refresh untuk area dashboard (via `lib/supabase/proxy.ts`).
- [ ] Store context dari session.
- [ ] Otorisasi owner/member dasar.

**Acceptance:** `store_id` tidak pernah diambil dari body request sebagai sumber kebenaran.

### Phase 5 — Dashboard shell

- [ ] Dashboard empat card responsif.
- [ ] Card Kasir Terpadu berisi tiga mode.
- [ ] Card Manajemen Toko menampilkan dummy/seed summary.
- [ ] Card Aset & Keuangan menampilkan saldo dan nilai inventory.
- [ ] Card AI & Riwayat menampilkan insight placeholder dan activity log.
- [ ] Semua data dibaca melalui service/query layer.

### Phase 6 — Transaction engine skeleton

Belum perlu seluruh UI kasir, tetapi kontrak domain harus tersedia:

- [ ] `createSaleTransaction()` via Supabase RPC.
- [ ] `createFuelTransaction()` via Supabase RPC.
- [ ] `createServiceTransaction()` via Supabase RPC.
- [ ] `recordStockMovement()`.
- [ ] `recordFinancialEntry()`.
- [ ] `recordActivityLog()`.
- [ ] transaction boundary menggunakan PostgreSQL function.
- [ ] unit test untuk rollback dan validasi stok.

### Phase 7 — Quality and documentation

- [ ] Lint lolos.
- [ ] Typecheck lolos.
- [ ] Test penting lolos.
- [ ] Production build lolos.
- [ ] `.env.example` diperbarui.
- [ ] README run instructions diperbarui.
- [ ] Architecture, database, dan ERD konsisten dengan implementasi.

## 7. Environment minimum

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Opsional pada fase selanjutnya:

```env
EMAIL_SERVER=
EMAIL_FROM=
AI_PROVIDER_API_KEY=
STORAGE_PROVIDER_KEY=
```

Tidak boleh menaruh nilai secret asli di `.env.example`.

## 8. Quality gate foundation

Foundation baru dapat ditutup jika:

- [ ] Instalasi dependency berhasil dari lockfile bersih.
- [ ] Migration berhasil pada database kosong.
- [ ] Seed berhasil.
- [ ] Register dan login berhasil.
- [ ] Pengguna tanpa session tidak dapat membuka dashboard.
- [ ] Pengguna toko A tidak dapat membaca data toko B.
- [ ] Dashboard dapat dirender tanpa hydration error.
- [ ] Mobile navigation berfungsi.
- [ ] Lint dan typecheck bersih.
- [ ] Production build berhasil.

## 9. Risiko utama dan mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Logic stok tersebar | stok tidak sinkron | semua perubahan stok melalui inventory service |
| Harga dihitung di client | manipulasi nilai | hitung ulang di server |
| Store ID dari request | kebocoran tenant | ambil store dari session |
| Penggunaan float | selisih uang | gunakan Decimal dan helper money |
| AI langsung mengubah data | kerusakan data | AI hanya insight/recommendation |
| Reset data terlalu mudah | kehilangan permanen | re-auth, typed confirmation, optional backup |
| Major upgrade dependency | build rusak | gunakan versi repository dan upgrade terpisah |

## 10. Definition of Done

Plan 001 selesai setelah seluruh acceptance criteria terpenuhi dan hasil quality gate dicatat. Jika ada bagian yang belum dapat diselesaikan, status tetap `In Progress` dan hambatan harus dijelaskan secara eksplisit.
