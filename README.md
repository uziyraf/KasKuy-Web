# Kaskuy Web

Aplikasi kasir/POS, manajemen stok, pencatatan keuangan, utang-piutang, laporan, dan AI Business Advisor untuk toko kecil dan menengah.

## Stack

- Next.js App Router
- TypeScript strict
- Tailwind CSS v4
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Row Level Security
- Supabase CLI (migrations, seed, type generation, database test)
- PostgreSQL Function/RPC untuk transaksi bisnis atomik

## Requirements

- Node.js >= 20.9.0
- npm (versi sesuai Node.js)
- Supabase CLI (untuk local database development — akan dikonfigurasi pada tahap berikutnya)

## Memulai

```bash
# Clone repository
git clone <repository-url>
cd kaskuy-web

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Isi .env.local dengan credential Supabase:
#   NEXT_PUBLIC_SUPABASE_URL=
#   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Script yang tersedia

| Perintah | Deskripsi |
|----------|-----------|
| `npm run dev` | Menjalankan development server Next.js |
| `npm run build` | Production build |
| `npm run start` | Menjalankan production server |
| `npm run lint` | Menjalankan ESLint |
| `npm run typecheck` | TypeScript type checking (`tsc --noEmit`) |

## Struktur dokumentasi

```text
docs/
├── plans/
│   └── 001-foundation.md      # Rencana fondasi project
├── 02-ui-guidelines.md         # Panduan design system dan UI
├── 03-architecture.md          # Arsitektur aplikasi
├── 04-database.md              # Dokumentasi database dan schema
└── 05-erd.md                   # Entity Relationship Diagram
```

## Environment variables

| Variable | Deskripsi |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase (publishable) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Anon/publishable key Supabase |

Jangan commit file `.env` atau `.env.local`. Gunakan `.env.example` sebagai template.

## Tahap berikutnya

- Setup Supabase local (`npx supabase init`)
- Migration database awal
- Implementasi autentikasi (Supabase Auth)
- Row Level Security
- Profil dan membership toko

## Aturan untuk AI agent

Baca [`AGENTS.md`](./AGENTS.md) sebelum menulis kode.

Stack wajib: Supabase. Prisma, Firebase, Auth.js, Clerk, dan ORM lain tidak boleh digunakan.
