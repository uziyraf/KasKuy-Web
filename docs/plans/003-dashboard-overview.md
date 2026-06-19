# Plan 003 — Dashboard Overview

## Status
- **Tahap:** In Progress
- **Prioritas:** High
- **Tujuan:** Membuat halaman utama `/dashboard` dengan empat card informatif menggunakan dummy data.

## 1. Tujuan

Menyediakan halaman dashboard utama yang terdiri dari:
- Card Kasir Terpadu dengan 6 quick actions.
- Card Histori Transaksi Terbaru dengan ringkasan metrik dan tabel transaksi.
- Card Aset & Keuangan dengan saldo, estimasi aset, sparkline SVG, dan callout pertumbuhan.
- Card Wawasan AI dengan dua insight dummy dan daftar riwayat aktivitas.
- Layout grid responsif dengan Dashboard Shell yang sudah tersedia.

## 2. Scope

### Termasuk
- Grid layout `xl:grid-cols-12` dengan pembagian 7/5.
- Reusable `DashboardCard` wrapper.
- `CashierQuickActions` dengan 6 link aksi.
- `TransactionHistoryCard` dengan metrik + tabel/card transaksi.
- `FinanceOverviewCard` dengan sparkline SVG.
- `AiInsightsCard` dengan insight cards + activity list.
- `MiniSparkline` SVG dekoratif.
- `ActivityList` untuk daftar aktivitas.
- Dummy data di `lib/data/dashboard.ts`.
- Format currency IDR di `lib/formatters/currency.ts`.
- Server Components seluruhnya.

### Tidak Termasuk
- Data Supabase.
- API Route.
- Auth.
- Chart library.
- Fitur bisnis sungguhan.
- Filter/tombol interaktif yang belum berfungsi.

## 3. Layout desktop (xl+)

```
┌──────────────────────────┬──────────────────┐
│                          │                  │
│   Kasir Terpadu          │  Aset & Keuangan │
│   (col-span-7)           │  (col-span-5)    │
│                          │                  │
├──────────────────────────┼──────────────────┤
│                          │                  │
│   Histori Transaksi      │  Wawasan AI      │
│   (col-span-7)           │  (col-span-5)    │
│                          │                  │
└──────────────────────────┴──────────────────┘
```

Pada tablet dan mobile: seluruh card satu kolom penuh.

## 4. Struktur komponen

```
components/dashboard/
├── dashboard-overview.tsx       # Komposisi grid
├── dashboard-card.tsx           # Card wrapper reusable
├── cashier-quick-actions.tsx    # 6 aksi cepat
├── transaction-history-card.tsx # Tabel transaksi
├── finance-overview-card.tsx    # Keuangan + sparkline
├── ai-insights-card.tsx         # AI insights + aktivitas
├── activity-list.tsx            # Daftar aktivitas
└── mini-sparkline.tsx           # SVG sparkline

lib/
├── data/dashboard.ts            # Dummy data
└── formatters/currency.ts       # IDR formatter
```

## 5. Dummy data

- 5 transaksi contoh dengan ID, tanggal, layanan, nominal, status.
- 2 insight AI (Prediksi Stok, Saran Bundling).
- 4 aktivitas terbaru.
- Metrik keuangan dan sparkline 14 titik.
- Growth percentage 12%.

## 6. Route quick actions

| Aksi | Href |
|------|------|
| Toko Barang | /kasir?mode=barang |
| Bensin | /kasir?mode=bensin |
| Top Up & Transfer | /kasir?mode=jasa |
| Catat Pemasukan | /keuangan?aksi=pemasukan |
| Catat Pengeluaran | /keuangan?aksi=pengeluaran |
| Pindah Dana | /keuangan?aksi=pindah-dana |
| Lihat Detail | /keuangan |

## 7. Accessibility

- Semantic HTML (`<table>`, `<thead>`, `<tbody>`).
- `aria-label` pada icon dekoratif (via `aria-hidden`).
- Focus visible pada link interaktif.
- Contrast warna sesuai design tokens.
- Sparkline menggunakan `role="img"` + `aria-label`.
- Status menggunakan teks + dot warna.

## 8. Acceptance criteria

- [ ] Empat card dashboard terlihat pada layout grid.
- [ ] Quick actions sebagai link dengan icon dan warna benar.
- [ ] Tabel transaksi dengan metrik ringkasan.
- [ ] Mobile transaksi menampilkan card, desktop tabel.
- [ ] Sparkline SVG tanpa chart library.
- [ ] Growth callout dengan link ke /keuangan.
- [ ] Insight AI dengan label "Insight contoh".
- [ ] Activity list dengan separator dan formatter nominal.
- [ ] Format IDR konsisten.
- [ ] Tidak ada horizontal overflow.
- [ ] Lint, typecheck, build lolos.

## 9. Validasi

```bash
npm run lint
npm run typecheck
npm run build
```
