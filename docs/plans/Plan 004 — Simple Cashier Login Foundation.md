# Plan 004 — Simple Cashier Login Foundation

> [!WARNING]
> This filename is superseded by `docs/plans/004-simple-cashier-login-foundation.md`.
> Keep this file only as a historical duplicate/reference. Use the normalized file for active work.

## Status

* **Tahap:** Superseded duplicate
* **Prioritas:** Critical
* **Tujuan:** Membuat login kasir sederhana untuk aplikasi pribadi KasKuy-Web tanpa sistem multi-store dan multi-member yang terlalu kompleks.

## 1. Latar belakang

KasKuy-Web saat ini dikembangkan sebagai aplikasi pribadi untuk kebutuhan kasir, stok, keuangan, dan laporan. Karena aplikasi ini bukan SaaS multi-toko, sistem autentikasi tidak perlu dibuat terlalu kompleks pada tahap awal.

Yang dibutuhkan saat ini adalah:

* akses masuk sederhana untuk kasir;
* identitas kasir yang melakukan transaksi;
* proteksi halaman dashboard/kasir dari akses bebas;
* fondasi session sederhana;
* struktur yang masih bisa dikembangkan nanti jika aplikasi menjadi multi-user.

## 2. Sasaran

Plan ini berhasil jika:

* halaman dashboard dan kasir tidak bisa dibuka tanpa login;
* kasir bisa login menggunakan PIN atau kode kasir;
* kasir aktif tersimpan dalam session cookie;
* transaksi kasir nantinya bisa dicatat dengan `cashier_id`;
* PIN tidak disimpan dalam plaintext;
* tidak ada sistem register publik;
* tidak ada multi-store membership yang rumit;
* UI yang sudah ada tidak dirombak.

## 3. Scope

### Termasuk

* tabel `cashier_accounts`;
* opsional tabel `cashier_sessions`;
* halaman login kasir;
* validasi PIN/kode kasir;
* session cookie untuk kasir aktif;
* logout kasir;
* route protection sederhana untuk dashboard;
* helper untuk membaca kasir aktif dari server;
* seed kasir development.

### Tidak termasuk

* Supabase Auth lengkap;
* register user publik;
* reset password email;
* profiles;
* store_members;
* multi-store onboarding;
* tenant isolation kompleks;
* role management lengkap;
* transaksi kasir atomik;
* inventory ledger;
* laporan PDF;
* AI insight real.

## 4. Struktur tabel

### `cashier_accounts`

```sql
id uuid primary key default gen_random_uuid()
name text not null
pin_hash text not null
is_active boolean not null default true
created_at timestamptz not null default now()
updated_at timestamptz not null default now()
```

Rules:

* PIN tidak boleh disimpan plaintext;
* hanya kasir aktif yang bisa login;
* nama kasir digunakan untuk activity log dan transaksi;
* kasir tidak perlu menjadi user Supabase Auth.

### `cashier_sessions` optional

```sql
id uuid primary key default gen_random_uuid()
cashier_id uuid not null references cashier_accounts(id)
opened_at timestamptz not null default now()
closed_at timestamptz
opening_cash numeric(14,2)
closing_cash numeric(14,2)
created_at timestamptz not null default now()
```

Rules:

* session bisa dipakai nanti untuk shift kasir;
* pada tahap awal boleh belum dipakai penuh.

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

* belum login → redirect ke `/login`
* sudah login → boleh masuk dashboard
* logout → hapus session cookie lalu redirect ke `/login`

## 6. Suggested routes

```txt
/login
/logout
/dashboard
/kasir
```

Login page harus sederhana:

* input nama/kode kasir atau pilih kasir;
* input PIN;
* tombol Masuk;
* error message jika PIN salah;
* loading state saat submit.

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

* Jangan refactor besar dashboard, kasir, finance, atau inventory.
* Jangan menambahkan Supabase Auth lengkap kecuali diminta.
* Jangan membuat register publik.
* Jangan membuat multi-store membership dulu.
* Jangan simpan PIN plaintext.
* Jangan expose service role key ke client.
* Validasi login harus dilakukan server-side.
* Session harus dibaca server-side untuk proteksi route.
* Jika ada dummy auth sementara, beri komentar jelas dan jangan klaim production-ready.

## 9. Acceptance criteria

* [ ] migration `cashier_accounts` tersedia;
* [ ] seed kasir development tersedia;
* [ ] login kasir bisa dilakukan;
* [ ] PIN salah ditolak;
* [ ] kasir nonaktif ditolak;
* [ ] session tersimpan setelah login;
* [ ] dashboard tidak bisa dibuka tanpa session;
* [ ] logout menghapus session;
* [ ] nama kasir aktif bisa ditampilkan di topbar;
* [ ] lint/typecheck/build dijalankan atau error dilaporkan.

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
