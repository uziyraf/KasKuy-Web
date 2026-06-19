# Plan 004 — Simple Cashier Login Foundation

## Status

- **Tahap:** Active
- **Prioritas:** Critical
- **Current scope:** Private/personal POS auth foundation.
- **Supersedes:** Multi-store/Supabase Auth foundation for the current phase only.

> [!IMPORTANT]
> This plan is the active auth direction for the immediate implementation phase. Full Supabase Auth, public registration, `profiles`, `stores`, `store_members`, store onboarding, and complex tenant RLS are future-phase ideas unless explicitly requested later.

## 1. Latar belakang

KasKuy-Web saat ini dikembangkan sebagai aplikasi pribadi untuk kebutuhan kasir, stok, keuangan, dan laporan. Karena aplikasi ini bukan SaaS multi-toko, sistem autentikasi tidak perlu dibuat terlalu kompleks pada tahap awal.

Yang dibutuhkan saat ini adalah:

- akses masuk sederhana untuk kasir;
- identitas kasir yang melakukan transaksi;
- proteksi halaman dashboard/kasir dari akses bebas;
- fondasi session sederhana;
- struktur yang masih bisa dikembangkan nanti jika aplikasi menjadi multi-user.

## 2. Sasaran

Plan ini berhasil jika:

- halaman dashboard dan kasir tidak bisa dibuka tanpa login;
- kasir bisa login menggunakan kode/username dan PIN;
- kasir aktif tersimpan dalam session cookie;
- transaksi kasir nantinya bisa dicatat dengan `cashier_id`;
- activity log nantinya bisa mencatat `cashier_id`;
- PIN tidak disimpan dalam plaintext;
- `pin_hash` tidak pernah dikirim ke client;
- validasi PIN dilakukan server-side;
- tidak ada sistem register publik;
- tidak ada multi-store membership yang rumit;
- UI yang sudah ada tidak dirombak.

## 3. Scope

### Termasuk

- tabel `cashier_accounts`;
- opsional tabel `cashier_sessions`;
- halaman login kasir;
- validasi kode/username kasir + PIN;
- session cookie untuk kasir aktif;
- logout kasir;
- route protection sederhana untuk dashboard;
- helper untuk membaca kasir aktif dari server;
- seed kasir development.

### Tidak termasuk

- Supabase Auth lengkap;
- register user publik;
- reset password email;
- `profiles`;
- `stores`;
- `store_members`;
- multi-store onboarding;
- tenant isolation kompleks;
- role management lengkap;
- transaksi kasir atomik;
- inventory ledger;
- laporan PDF;
- AI insight real.

## 4. Struktur tabel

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

- `code` atau username adalah identifier login kasir;
- PIN tidak boleh disimpan plaintext;
- `pin_hash` hanya boleh dibaca/validasi di server;
- `pin_hash` tidak boleh dikirim ke Client Component, API response, atau browser storage;
- hanya kasir aktif yang bisa login;
- nama kasir digunakan untuk topbar, activity log, dan transaksi;
- `cashier_id` akan dipakai nanti pada `transactions` dan `activity_logs`;
- kasir tidak perlu menjadi user Supabase Auth pada fase ini.

### `cashier_auth_sessions` (auth token tracking)

```sql
id uuid primary key default gen_random_uuid()
cashier_id uuid not null references cashier_accounts(id) on delete cascade
session_token_hash text not null unique
expires_at timestamptz not null
revoked_at timestamptz
created_at timestamptz not null default now()
```

Rules:

- Stores only a hash of the session token; raw token is stored in the cookie only.
- Expired or revoked sessions are rejected during validation.
- Session validation: hash cookie token, compare with `session_token_hash` in DB.
- This table is for auth session management. A future `cashier_sessions` table (with shift timestamps and opening/closing cash) can be added later for shift tracking.

## 5. Route protection

Protected routes:

```txt
/dashboard
/kasir
/keuangan
/manajemen-toko
/pengaturan
/wawasan-ai
```

Behavior:

- belum login → redirect ke `/login`;
- sudah login → boleh masuk dashboard;
- logout → hapus session cookie lalu redirect ke `/login`.

## 6. Suggested routes

```txt
/login
/logout
/dashboard
/kasir
```

Login page harus sederhana:

- input kode/username kasir atau pilih kasir;
- input PIN;
- tombol Masuk;
- error message jika PIN salah;
- loading state saat submit.

## 7. Suggested files

```txt
app/(auth)/login/page.tsx
app/(auth)/login/actions.ts
app/(dashboard)/layout.tsx
middleware.ts

lib/auth/cashier-session.ts
lib/auth/cashier-auth.ts
lib/queries/cashiers.ts
lib/actions/cashiers.ts

supabase/migrations/
supabase/seed.sql
```

## 8. Implementation rules

- Jangan refactor besar dashboard, kasir, finance, inventory, AI, atau UI dashboard.
- Jangan menambahkan Supabase Auth lengkap kecuali diminta.
- Jangan membuat register publik.
- Jangan membuat multi-store membership dulu.
- Jangan simpan PIN plaintext.
- Jangan expose `pin_hash` ke client.
- Jangan expose service role key ke client.
- Validasi login harus dilakukan server-side.
- Session harus dibaca server-side untuk proteksi route.
- Jika ada dummy auth sementara, beri komentar jelas dan jangan klaim production-ready.

## 9. Acceptance criteria

- [x] migration `cashier_accounts` tersedia;
- [x] migration `cashier_auth_sessions` tersedia;
- [x] seed kasir development tersedia;
- [x] PIN di-hash (tidak plaintext);
- [x] validasi PIN server-side;
- [x] `pin_hash` tidak pernah dikirim ke client;
- [x] login kasir bisa dilakukan memakai `code`/username dan PIN;
- [x] PIN salah ditolak;
- [x] kasir nonaktif ditolak;
- [x] session tersimpan setelah login;
- [x] dashboard tidak bisa dibuka tanpa session;
- [x] logout menghapus/revoke session;
- [x] nama kasir aktif bisa ditampilkan di topbar;
- [x] `cashier_id` tersedia untuk transaksi/activity log masa depan;
- [ ] lint/typecheck/build dijalankan atau error dilaporkan.

## 10. Manual test

1. Jalankan app.
2. Buka `/dashboard` tanpa login.
3. Pastikan redirect ke `/login`.
4. Login dengan PIN salah.
5. Pastikan muncul error.
6. Login dengan PIN benar.
7. Pastikan masuk ke dashboard.
8. Buka `/kasir`.
9. Pastikan tetap bisa masuk.
10. Logout.
11. Pastikan kembali ke `/login`.
12. Buka `/dashboard` lagi.
13. Pastikan redirect ke `/login`.
