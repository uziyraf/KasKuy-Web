# Plan 002 — Dashboard Shell

## Status
- **Tahap:** In Progress
- **Prioritas:** High
- **Tujuan:** Membuat layout dashboard Kaskuy Web berupa sidebar, topbar, dan route group responsif.

## 1. Tujuan

Menyediakan shell layout yang konsisten untuk seluruh halaman dashboard, mencakup:
- Sidebar desktop tetap (280px) dengan navigasi utama dan footer.
- Sidebar mobile sebagai drawer dengan overlay.
- Topbar sticky dengan search, notifikasi, help, dan profile fallback.
- Route group `(dashboard)` agar URL bersih.
- Active navigation berdasarkan pathname.

## 2. Scope

### Termasuk
- Konfigurasi navigasi terpusat di `config/navigation.ts`.
- Komponen `Sidebar`, `Topbar`, dan `DashboardShell` di `components/layout/`.
- Route group `app/(dashboard)/` dengan layout dan halaman placeholder.
- Enam route: `/dashboard`, `/kasir`, `/manajemen-toko`, `/keuangan`, `/wawasan-ai`, `/pengaturan`.
- Active state berdasarkan exact/prefix match.
- Mobile drawer dengan overlay, close, hamburger, dan Escape.
- Profile fallback inisial tanpa gambar remote.
- Search input visual tanpa query bisnis.
- Body scroll lock saat mobile drawer terbuka.
- Accessibility: `aria-current`, `aria-label`, semantic HTML, focus visible.

### Tidak Termasuk
- Auth/login/logout sungguhan.
- Supabase session/profile.
- Dashboard empat card.
- Fitur bisnis.
- Database migration.
- Dark mode.
- Focus trap untuk drawer.

## 3. Struktur file

```
config/
└── navigation.ts

components/
└── layout/
    ├── dashboard-shell.tsx
    ├── sidebar.tsx
    └── topbar.tsx

app/
└── (dashboard)/
    ├── layout.tsx
    ├── dashboard/
    │   └── page.tsx
    ├── kasir/
    │   └── page.tsx
    ├── manajemen-toko/
    │   └── page.tsx
    ├── keuangan/
    │   └── page.tsx
    ├── wawasan-ai/
    │   └── page.tsx
    └── pengaturan/
        └── page.tsx
```

## 4. Desain desktop

- Sidebar:
  - Fixed kiri, lebar 280px, tinggi 100dvh, putih, shadow-card.
  - Header: Kaskuy Web (text-primary, text-2xl, bold) + RETAIL MANAGEMENT (text-xs, uppercase).
  - Navigation: gap-4, py-3, rounded-[1.5rem], icon 20px.
  - Active: bg-primary-container, text-on-primary-container, font-bold.
  - Inactive: text-on-surface-variant, hover:bg-surface-container-low.
  - Footer: Buka Kasir (bg-primary), Pengaturan, Keluar (text-error).

- Topbar:
  - Sticky top-0, tinggi 64px, bg-surface, shadow-card.
  - Desktop padding horizontal 40px.
  - Search input rounded-full, bg-surface-container-low, 256px width.
  - Icon buttons lingkaran 40px.
  - Profile avatar 32px, bg-primary-container.

- Main content:
  - lg:pl-[280px] untuk mengimbangi sidebar.
  - Padding: px-10 desktop, px-6 tablet, px-4 mobile.
  - min-h-[calc(100dvh-4rem)].

## 5. Desain mobile

- Sidebar desktop hidden (lg:hidden).
- Hamburger di topbar membuka drawer.
- Drawer: fixed inset-y-0 left-0, w-72, z-50, transform transition.
- Overlay: fixed inset-0, bg-black/30, backdrop-blur-[1px], z-40.
- Drawer memiliki tombol close di header.
- Klik overlay menutup drawer.
- Escape menutup drawer.
- Body scroll diblokir saat drawer terbuka.
- Nama profile di topbar boleh hidden.

## 6. Navigation mapping

| Label | Href | Match | Group |
|---|---|---|---|
| Dashboard | /dashboard | exact | main |
| Kasir Terpadu | /kasir | prefix | main |
| Manajemen Toko | /manajemen-toko | prefix | main |
| Aset & Keuangan | /keuangan | prefix | main |
| Wawasan AI | /wawasan-ai | prefix | main |
| Pengaturan | /pengaturan | prefix | secondary |

## 7. Accessibility

- `<aside>` untuk sidebar.
- `<nav aria-label="Navigasi utama">` untuk menu.
- `aria-current="page"` pada item aktif.
- Icon dekoratif `aria-hidden="true"`.
- Icon button memiliki `aria-label` dan `title`.
- Search memiliki label visually hidden.
- Focus visible ring pada semua interaksi.
- Escape menutup mobile drawer.
- Tombol menggunakan `<button>`.
- Navigasi menggunakan `<Link>` dari Next.js.

## 8. Acceptance criteria

- [ ] Sidebar desktop 280px terlihat di lg+.
- [ ] Mobile drawer dapat dibuka/ditutup.
- [ ] Topbar sticky dan responsif.
- [ ] Active navigation sesuai pathname.
- [ ] Semua 6 route tidak 404.
- [ ] Buka Kasir menuju /kasir.
- [ ] Keluar belum menjalankan logout.
- [ ] Search menggunakan input semantik.
- [ ] Avatar tanpa external image.
- [ ] Lint, typecheck, build lolos.
- [ ] Tidak ada class invalid.
- [ ] Tidak ada horizontal overflow.

## 9. Validasi

```bash
npm run lint
npm run typecheck
npm run build
npm ls lucide-react --depth=0
rg -n --glob '!node_modules/**' --glob '!.next/**' "size-|h-\[1632px\]|placehold\.co|Create Next App|Geist" .
```
