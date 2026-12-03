# Capy Admin Panel

Template starter pack Web Admin modern berbasis **React 19 + Vite 8 + TypeScript 7 + Bun** dengan palet **Executive Slate & Teal**, Anti-Glare Light Mode & Deep Slate Dark Mode, Multi-Bahasa (`id` / `en`), AG-Grid v36+ (`themeBalham`), satuan mata uang global, serta ekspor Excel & PDF di sisi klien.

## Cuplikan Layar (Showcase)

| Dashboard (Anti-Glare Light Mode) | Dashboard (Deep Slate Dark Mode) |
| :---: | :---: |
| ![Dashboard Light Mode](./docs/screenshots/dashboard-light.png) | ![Dashboard Dark Mode](./docs/screenshots/dashboard-dark.png) |

| Manajemen Produk (AG-Grid Balham) | Laporan & Analitik (Ekspor PDF & Excel) |
| :---: | :---: |
| ![Products AG-Grid](./docs/screenshots/products.png) | ![Reports & Analytics](./docs/screenshots/reports.png) |

<details>
<summary>Lihat Halaman Login</summary>

![Login Page](./docs/screenshots/login.png)

</details>

## Fitur Utama

- **Desain & Tema**: Executive Slate & Teal, Light Mode anti-silau (`#e6ebe9` / `#f5f7f6`), Dark Mode (`#0c111d` / `#151c2c`), font **Plus Jakarta Sans**, dan custom thin scrollbar.
- **Multi-Bahasa (`i18next`) & Waktu (`Day.js`)**: Bahasa Indonesia (default) dan Inggris, toggle `LanguageSwitch` satu klik, jam live di Navbar, serta sinkronisasi locale Day.js.
- **Judul Tab Dinamis**: `DocumentTitleSync` otomatis membaca `<h1>` aktif dengan format `<Judul Halaman> - <appName>`.
- **Tabel Interaktif (`AG-Grid v36+`)**: Tema `themeBalham` Light/Dark, filter tanggal-only, `SelectFloatingFilter`, kolom aksi pinned kanan, double-click baris, dan pilihan limit data (`100`–`5000` / `Semua`).
- **Ekspor & Impor**:
  - **Excel (`ExcelJS`)**: Ekspor `.xlsx` terformat, laporan multi-sheet dengan grafik tertanam, serta impor `.xlsx` dengan pratinjau edit inline dan unduh template ber-sheet `Referensi` (`dataValidation`).
  - **PDF (`jsPDF` + `jspdf-autotable`)**: Laporan A4 landscape dengan tabel ringkasan, grafik, dan rincian langsung di browser.
- **Satuan Mata Uang Global**: Penuh, Ribuan, Jutaan, dan Miliaran — tersimpan di `localforage` dan diterapkan ke Dashboard, grafik, serta Laporan.
- **Modul Bawaan (Mock Ready)**: Dashboard, Pengguna (Modal), Produk (Form/Detail/Import), Penjualan (alur status + timeline + Void), Target Penjualan (grid 12 bulan), Log Aktivitas (read-only), Laporan & Analitik, Peran & Hak Akses (matriks izin), dan Pengaturan.

---

## Mulai Cepat dengan AI Agent (Direkomendasikan)

Repo ini sudah menyertakan **Agent Skill** di `.agents/skills/capy-admin-panel/`. Cara tercepat dan paling hemat token adalah memasang skill-nya sekali, lalu salin-tempel prompt di bawah ini ke AI coding assistant Anda.

### 1. Pasang Skill

```bash
npx skills add pengikut-raja-capybara/capy-admin-panel
```

### 2. Prompt Init Proyek Baru

```markdown
Gunakan skill `capy-admin-panel` untuk menginisialisasi proyek web admin baru bernama `<nama-proyek>` (judul aplikasi: `<Nama Aplikasi>`):
1. Tarik kerangka dari starter repo `pengikut-raja-capybara/capy-admin-panel` tanpa riwayat git lama, lalu jalankan `bun install`.
2. Sesuaikan branding (`package.json`, `themeConfig.appName`, `index.html`, `storage.ts`, `locales/id` & `locales/en`).
3. Pertahankan modul inti (`auth`, `dashboard`, `users`, `roles`, `activityLogs`, `settings`) dan hapus/ganti modul contoh (`products`, `sales`, `targets`, `reports`) sesuai kebutuhan domain `<domain-proyek>`.
4. Pastikan `bun run lint` dan `bun run build` lulus tanpa error.
```

### 3. Prompt Tambah Modul Baru (Di Proyek yang Sudah Ada)

```markdown
Tambahkan modul `<Nama Modul>` mengikuti standar `capy-admin-panel`:
- Field: `<daftar field & tipenya>` (otomatis pilih Modal jika 2–8 field, atau FormPage + DetailPage + ImportPage jika > 8 field).
- Wajib gunakan `isActive: 'Y' | 'N'` (ubah status via tombol gembok + konfirmasi, bukan di dalam form), `DataGrid` (`themeBalham`), validasi `validation.ts`, format uang `formatIdrByUnit` (jika ada nominal), serta terjemahan lengkap di `locales/id` & `locales/en`.
- Daftarkan reducer di `store.ts`, rute di `AppRoutes.tsx`, menu di `Sidebar.tsx`, dan izin di `ROLE_MODULES`, lengkap dengan mock data fallback.
- Verifikasi dengan `bun run lint` dan `bun run build`.
```

---

## Panduan Manual (Init & Develop dari Awal)

Pastikan [Bun](https://bun.sh) sudah terpasang.

### 1. Buat Proyek dari Starter

**Opsi A — Tarik cepat tanpa riwayat Git lama (direkomendasikan):**

```bash
bunx degit pengikut-raja-capybara/capy-admin-panel my-admin
cd my-admin
git init
```

**Opsi B — Pakai tombol _Use this template_ di GitHub:**
Klik **Use this template → Create a new repository** di halaman repo ini, lalu `git clone` repo baru Anda.

**Opsi C — Clone langsung lalu reset Git:**

```bash
git clone --depth 1 https://github.com/pengikut-raja-capybara/capy-admin-panel.git my-admin
cd my-admin
rm -rf .git   # Windows PowerShell: Remove-Item -Recurse -Force .git
git init
```

### 2. Instal Dependensi & Jalankan Dev Server

```bash
bun install
cp .env.example .env
bun run dev
```

### 3. Checklist Branding & Identitas Proyek

1. `package.json` → ubah `"name"` sesuai nama proyek baru.
2. `src/config/themeConfig.ts` → ubah `appName` (sumber tunggal nama aplikasi di Sidebar, Login, judul tab, dan ekspor), palet warna, atau default bahasa/satuan mata uang.
3. `index.html` → ubah `<title>` awal agar selaras dengan `appName`.
4. `public/favicon.svg` → ganti logo/favicon jika memakai branding sendiri.
5. `src/utils/storage.ts` → ubah `localforage.config({ name: 'NamaAplikasiAnda' })` agar storage lokal tidak bentrok dengan proyek lain di `localhost`.
6. `src/locales/id/translation.json` & `src/locales/en/translation.json` → selaraskan `app.name`.

### 4. Sesuaikan Modul dengan Domain Bisnis

- **Modul Inti (pertahankan)**: `auth`, `dashboard`, `users`, `roles`, `activityLogs`, `settings`, serta seluruh `components/`, `layouts/`, `styles/`, dan `utils/`.
- **Modul Contoh (boleh diganti/dihapus)**: `products`, `sales`, `targets`, `reports`. Jika menghapus atau mengganti modul contoh, perbarui juga:
  - `src/app/store.ts` (daftar reducer)
  - `src/routes/AppRoutes.tsx` (daftar rute)
  - `src/components/navigation/Sidebar.tsx` (daftar menu)
  - `src/features/roles/rolesTypes.ts` (`ROLE_MODULES` untuk matriks hak akses)

### 5. Hubungkan ke Backend API Asli

1. Isi `VITE_API_BASE_URL` di `.env` (contoh: `https://api.domain-anda.com/api`).
2. Daftarkan path endpoint di `src/api/endpoints.ts`.
3. Ganti fallback mock data di `src/features/auth/authService.ts` dan asyncThunk pada `src/features/<modul>/*Slice.ts` dengan panggilan `axiosInstance`.

### 6. Menambah Modul Baru secara Manual

- **2–8 field**: buat `[Module]Modal.tsx`, `[Module]ImportModal.tsx`, dan `[Module]ListPage.tsx`.
- **> 8 field / item dinamis**: buat `[Module]ListPage.tsx`, `[Module]FormPage.tsx`, `[Module]DetailPage.tsx`, dan `[Module]ImportPage.tsx`.
- **Audit / read-only**: buat `[Module]ListPage.tsx` tanpa `onAdd` + modal detail view-only.
- Tambahkan key terjemahan yang identik di `src/locales/id/translation.json` dan `src/locales/en/translation.json`.

### 7. Verifikasi Sebelum Commit / Deploy

```bash
bun run lint
bun run build
```

### Script Tersedia

| Perintah | Keterangan |
| :--- | :--- |
| `bun run dev` | Menjalankan Vite dev server |
| `bun run build` | Type-check (`tsc -b`) dan build produksi |
| `bun run lint` | Menjalankan linter `oxlint` |
| `bun run preview` | Pratinjau hasil build produksi |

---

## Struktur Direktori

```text
.agents/
└── skills/
    └── capy-admin-panel/   # Agent Skill & panduan arsitektur (otomatis aktif saat clone)
public/
└── favicon.svg
src/
├── api/            # Axios instance + interceptors & konstanta endpoint
├── app/            # Redux store & typed hooks
├── components/     # common/, charts/, grid/, navigation/
├── config/         # themeConfig, chartSetup, i18n
├── features/       # Redux slices & types per modul
├── layouts/        # AuthLayout & AdminLayout
├── locales/        # Kamus terjemahan id & en
├── pages/          # Halaman auth, admin, & NotFoundPage
├── routes/         # AppRoutes, ProtectedRoute, GuestRoute
├── styles/         # Tailwind CSS v4, CSS variables, override AG-Grid & scrollbar
└── utils/          # alert, currency, date, excelExport, excelImport, reportExport, storage, validation
```

## Akun Demo

Pada halaman login, gunakan email `admin@example.com` dengan kata sandi apa saja (seluruh modul dilengkapi mock data fallback).
