# UI Guidelines — Kaskuy Web

## 1. Design direction

Kaskuy menggunakan gaya **Modern Minimalist with Tactile Softness** dengan prinsip **Optimistic Utility**: efisien, ramah, mudah dipahami, dan tidak terasa seperti software enterprise yang kaku.

Karakter utama:

- ruang putih yang lega;
- warna pastel yang tetap profesional;
- radius besar;
- shadow ambient yang halus;
- teks slate, bukan hitam murni;
- interaksi sederhana dan terasa cepat.

## 2. Design tokens

### 2.1 Color tokens

```css
:root {
  --surface: #f8f9ff;
  --surface-dim: #cbdbf5;
  --surface-bright: #f8f9ff;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #eff4ff;
  --surface-container: #e5eeff;
  --surface-container-high: #dce9ff;
  --surface-container-highest: #d3e4fe;

  --on-surface: #0b1c30;
  --on-surface-variant: #3d4949;
  --outline: #6d7979;
  --outline-variant: #bcc9c8;

  --primary: #006a6a;
  --on-primary: #ffffff;
  --primary-container: #4ebaba;
  --on-primary-container: #004747;

  --secondary: #735c00;
  --on-secondary: #ffffff;
  --secondary-container: #fcd664;
  --on-secondary-container: #745c00;

  --tertiary: #1c6b42;
  --on-tertiary: #ffffff;
  --tertiary-container: #6eba89;
  --on-tertiary-container: #004928;

  --error: #ba1a1a;
  --on-error: #ffffff;
  --error-container: #ffdad6;
  --on-error-container: #93000a;
}
```

Jangan menggunakan `#000000` untuk teks utama.

### 2.2 Typography

Gunakan Inter melalui `next/font` agar loading font stabil.

| Token | Desktop | Weight | Line height | Penggunaan |
|---|---:|---:|---:|---|
| Display Large | 48px | 700 | 1.2 | welcome/empty hero |
| Headline Large | 32px | 600 | 1.3 | page title desktop |
| Headline Mobile | 24px | 600 | 1.3 | page title mobile |
| Headline Medium | 24px | 600 | 1.4 | card title utama |
| Body Large | 18px | 400 | 1.6 | deskripsi penting |
| Body Medium | 16px | 400 | 1.6 | konten default |
| Label Medium | 14px | 500 | 1.4 | input/button |
| Label Small | 12px | 600 | 1.2 | metadata/chip |

Hindari heading berlebihan. Satu halaman umumnya memiliki satu `h1`.

### 2.3 Radius

```text
sm      4px
base    8px
md      12px
lg      16px
xl      24px
full    9999px
```

Gunakan:

- container utama/card/modal: 24px;
- input dan button: 16px;
- chip/badge/avatar: full;
- table wrapper: 24px;

Jangan mengandalkan nama class Tailwind tanpa memeriksa konfigurasi. Pastikan token `xl` benar-benar bernilai 24px jika dokumentasi menggunakan `rounded-xl`.

### 2.4 Spacing

Base unit: 4px.

```text
xs              8px
sm              16px
md              24px
lg              32px
xl              48px
sidebar width   280px
gutter          24px
mobile margin   16px
desktop margin  40px
```

Semua spacing baru harus mengikuti kelipatan 4px.

### 2.5 Elevation

```css
--shadow-level-1: 0 4px 20px rgba(100, 116, 139, 0.06);
--shadow-level-2: 0 12px 32px rgba(100, 116, 139, 0.12);
```

- Level 0: page background.
- Level 1: card dan sidebar.
- Level 2: dropdown, popover, modal.

Hover card interaktif boleh sedikit terangkat, tetapi jangan memakai transform berlebihan.

## 3. Layout

### Desktop

- Sidebar tetap: 280px.
- Main content fluid.
- Outer margin: 40px.
- Grid: 12 kolom.
- Gutter: 24px.

### Tablet

- Grid: 8 kolom.
- Sidebar dapat diperkecil atau menjadi drawer.
- Outer margin: 24px.

### Mobile

- Grid: 4 kolom.
- Margin: 16px.
- Sidebar berubah menjadi drawer/bottom navigation sesuai implementasi.
- Card empat dashboard ditumpuk satu kolom.
- Primary action tetap mudah dijangkau.

## 4. Komponen wajib

### 4.1 Button

Variants minimum:

- `primary`: teal solid, teks putih;
- `secondary`: warm yellow container;
- `ghost`: transparan, teks primary;
- `danger`: error container/solid sesuai konteks;
- `icon`: bentuk lingkaran;
- `loading`: spinner + disabled.

Aturan:

- tinggi minimum 44px untuk aksi utama;
- icon memiliki accessible label;
- jangan hanya mengandalkan warna untuk membedakan status;
- disabled harus terlihat dan tidak dapat dipicu keyboard.

### 4.2 Input

Default:

- background abu muda/`surface-container-low`;
- tanpa border keras;
- focus menjadi putih dengan ring primary 2px;
- error memakai teks dan ring error;
- selalu memiliki label.

Buat helper text terpisah dari error text.

### 4.3 Card

- Background putih.
- Radius 24px.
- Level 1 shadow.
- Header, content, dan footer memiliki padding konsisten.
- Gunakan tonal section atau border sangat halus jika perlu memisahkan header.

### 4.4 Badge/status

Status stok:

| Status | Kondisi | Gaya |
|---|---|---|
| Aman | stok > minimum | green wash |
| Kritis | 0 < stok <= minimum | yellow wash |
| Habis | stok = 0 | red wash |
| Nonaktif | produk inactive | neutral wash |

Badge harus menyertakan teks, bukan warna saja.

### 4.5 Table

- Wrapper rounded 24px.
- Header memiliki background tonal halus.
- Row hover lembut.
- Kolom aksi berada di kanan.
- Pada mobile, gunakan horizontal scroll atau card list; jangan memadatkan semua kolom.
- Loading memakai skeleton rows.
- Empty state memiliki pesan dan CTA yang relevan.

### 4.6 Dialog

- Gunakan untuk aksi fokus seperti pembayaran, tambah stok, dan konfirmasi.
- Destructive dialog wajib menjelaskan dampak.
- Reset data membutuhkan typed confirmation dan re-authentication.

## 5. Dashboard empat card

### Card Kasir Terpadu

- Menjadi card aksi paling dominan.
- Tiga mode: Barang, Bensin, Jasa Top Up/Transfer.
- Tampilkan omzet dan jumlah transaksi hari ini secara ringkas.
- CTA utama harus terlihat jelas.

### Card Manajemen Toko

- Ringkasan jumlah produk, aman, kritis, dan habis.
- Daftar maksimal lima produk yang perlu perhatian.
- CTA: Tambah Barang dan Kelola Stok.

### Card Aset & Keuangan

Tampilkan secara terpisah:

- saldo tersedia;
- nilai modal persediaan;
- potensi nilai jual;
- estimasi laba persediaan.

Jangan menyebut nilai persediaan sebagai kas tunai.

### Card AI & Riwayat

- Maksimal dua insight prioritas.
- Severity terlihat jelas.
- Activity log terbaru berada di bagian bawah.
- Sertakan timestamp relatif dan absolut pada detail.

## 6. Form behavior

- Jangan menghapus input pengguna saat request gagal.
- Disable submit ketika sedang memproses.
- Tampilkan validasi dekat field.
- Tampilkan toast hanya untuk feedback global; error field tetap inline.
- Nominal rupiah ditampilkan terformat, tetapi dikirim sebagai nilai yang telah dinormalisasi.
- Quantity bensin mendukung desimal.
- Foto produk memiliki preview dan validasi ukuran/type.

## 7. Accessibility

Wajib:

- semantic HTML;
- label dan `aria-describedby`;
- focus visible;
- keyboard navigation;
- icon button memiliki nama;
- modal menangkap fokus dengan benar;
- contrast memadai;
- pesan error tidak hanya lewat warna;
- target sentuh minimum sekitar 44px.

## 8. Content style

Gunakan bahasa Indonesia yang singkat dan ramah.

Baik:

- “Tambah barang”
- “Stok hampir habis”
- “Transaksi berhasil disimpan”
- “Periksa kembali nominal pembayaran”

Hindari:

- istilah teknis yang tidak perlu;
- pesan error mentah;
- kalimat menyalahkan pengguna;
- label ambigu seperti “Submit” atau “OK” jika aksi bisa dibuat spesifik.

## 9. State matrix

Setiap halaman data wajib menangani:

- initial loading;
- refreshing;
- empty;
- filtered empty;
- validation error;
- server error;
- unauthorized;
- success;
- disabled action.

## 10. Larangan UI

- Jangan memakai pure black.
- Jangan membuat gradient dekoratif berlebihan.
- Jangan membuat shadow gelap/keras.
- Jangan memakai lebih dari satu primary CTA dominan dalam satu area.
- Jangan menaruh seluruh aksi dalam icon tanpa label/tooltip.
- Jangan menampilkan data AI seolah pasti benar.
