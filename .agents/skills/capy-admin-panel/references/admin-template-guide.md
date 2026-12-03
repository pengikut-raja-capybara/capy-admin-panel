# Minimum Requirements Specification (MRS): Capy Admin Panel (React + Vite + TypeScript + Bun)

Dokumen ini adalah acuan spesifikasi teknis, fungsional, dan desain (_AI-Ready Blueprint_) untuk template **Capy Admin Panel**. Tujuannya agar AI coding assistant bisa men-generate kerangka kerja (_boilerplate_) dan fitur Web Admin secara konsisten, _type-safe_, dan responsif, tanpa ambiguitas arsitektur. Cakupannya:

- Tampilan ramah mata: **Anti-Glare Light Mode** dan **Deep Slate Dark Mode**.
- **Multi-bahasa** dengan `i18next`.
- Manajemen waktu dengan **Day.js**.
- **Satuan mata uang** (Penuh / Ribuan / Jutaan / Miliaran).
- **Judul tab dinamis** per halaman.
- Ekspor/impor **Excel** dengan **ExcelJS** (pratinjau edit dan sheet referensi).
- Ekspor laporan **PDF** di sisi klien dengan **jsPDF**.

## 1. Tech Stack, Runtime & Library Utama

Seluruh dependensi memakai versi stabil terbaru. **TypeScript** wajib ketat (`strict: true`), dan **Bun** menjadi _package manager_ sekaligus _runtime_ default. Versi acuan template saat ini:

| Kategori                      | Library / Paket (versi acuan)                                    | Peran & Konfigurasi Utama |
| :---------------------------- | :--------------------------------------------------------------- | :------------------------ |
| **Runtime & Package Manager** | `bun`                                                            | Menjalankan script (`bun run dev`, `bun run build`, `bun run lint`) dan instalasi paket (`bun add`, `bun install`). Proyek dibuat dari template `react-ts` (`bun create vite@latest my-admin --template react-ts`). |
| **Core & Build Tool**         | `react` & `react-dom` ^19, `typescript` ~7, `vite` ^8, `@vitejs/plugin-react` ^6 | TypeScript memakai `strict: true` dan `verbatimModuleSyntax: true`. Di TS 7 tidak perlu `baseUrl`, cukup `"paths": { "@/*": ["./src/*"] }`. Linter bawaan: `oxlint` ^1.9x. |
| **State Management**          | `@reduxjs/toolkit` ^2, `react-redux` ^9                          | State global _type-safe_ (`RootState`, `AppDispatch`, `useAppDispatch`, `useAppSelector`). Slice: `auth`, `ui` (`themeMode`, `language`, `currencyUnit`), `users`, `products`, `sales`, `targets`, `roles`, `activityLogs`. |
| **HTTP Client**               | `axios` ^1                                                       | Instance terpusat dengan _typed response/request_. _Request interceptor_ menyisipkan Bearer token dan header `Accept-Language`. _Response interceptor_ menangani error `401`, `403`, dan `500+`. |
| **Client Storage**            | `localforage` ^1.10                                              | Penyimpanan asinkron (IndexedDB/WebSQL/localStorage) untuk token, profil user, limit tabel, tema, dan bahasa. Kuncinya ada di `STORAGE_KEYS` (lihat §7A). |
| **Routing**                   | `react-router-dom` ^7                                            | Routing deklaratif dengan _Protected Route_ dan _Guest Route_, _lazy loading_ halaman (`RouteFallback` `min-h-screen`), _redirect_ `/` → `/admin/dashboard`, dan `*` → `NotFoundPage`. |
| **Styling & Dark/Light Mode** | `tailwindcss` ^4.3, `@tailwindcss/vite`                          | Tailwind v4 dengan konfigurasi CSS-first (`@import "tailwindcss";` dan `@custom-variant dark` di `src/styles/index.css`). Palet **Executive Slate & Teal**, font **Plus Jakarta Sans**, dan custom thin scrollbar. |
| **Data Grid / Tabel**         | `ag-grid-react`, `ag-grid-community` ^36                         | **AG-Grid Theming API** (`themeBalham` + `colorSchemeLight`/`colorSchemeDark` dengan `.withParams(...)`), `ModuleRegistry.registerModules([AllCommunityModule])`, filter tanggal-only, filter select, dan kolom aksi. |
| **Alert & Notification**      | `sweetalert2` ^11, `sweetalert2-react-content`                   | Dialog konfirmasi (hapus, aktif/nonaktif, void, logout), alert error/info, dan toast kanan-bawah (`position: 'bottom-end'`, `showCloseButton: true`). Adaptif Dark/Light dan diterjemahkan lewat `i18next`. |
| **Chart & Visualisasi**       | `chart.js` ^4.6, `react-chartjs-2` ^6                            | Grafik Line, Bar, dan Doughnut yang responsif di Dashboard dan Laporan. Juga dirender _off-screen_ menjadi PNG untuk disematkan ke PDF/XLSX. |
| **Multi-Bahasa (i18n)**       | `i18next` ^27, `react-i18next` ^18                               | Bahasa Indonesia (`id`, default) dan Inggris (`en`) untuk seluruh teks UI, menu, header tabel, label form, validasi, status, satuan mata uang, dan pesan alert. |
| **Tanggal & Waktu**           | `dayjs` ^1.11                                                    | Format tanggal/waktu, jam live di Navbar, relative time, dan penamaan file ekspor. Locale `dayjs/locale/id` dan `dayjs/locale/en`. |
| **Ekspor & Impor Excel**      | `exceljs` ^4.4                                                   | Ekspor `.xlsx` terformat (termasuk laporan multi-sheet dengan grafik tertanam). Impor `.xlsx` dengan pratinjau yang bisa diedit inline dan **Unduh Template** (sheet `Referensi` + dropdown `dataValidation`). |
| **Ekspor PDF**                | `jspdf` ^4.2, `jspdf-autotable` ^5                               | PDF laporan dibuat langsung di browser (_client-side_): A4 landscape, banner judul, tabel ringkasan, grafik, dan tabel rincian per bagian. Tidak butuh backend. |
| **Iconography**               | `react-icons` ^5                                                 | Seluruh komponen konsisten memakai **Ionicons 5 (`react-icons/io5`)**. |

## 2. Struktur Direktori Proyek (TypeScript)

AI harus membuat dan mematuhi struktur `.ts` / `.tsx` berikut agar _separation of concerns_ dan _type definitions_ tetap terjaga:

```text
public/
└── favicon.svg                 # Logo Capybara (dipakai untuk favicon, Sidebar, AuthLayout, LoginPage, InitialAuthPage)
index.html                      # lang="id", <link rel="icon" href="/favicon.svg">, <title> default = appName, font Plus Jakarta Sans 400–800
src/
├── api/
│   ├── axiosInstance.ts        # Konfigurasi Axios + Interceptors (localforage, bahasa, error 401/403/500+)
│   └── endpoints.ts            # Konstanta URL endpoint API per modul (AUTH, USERS, PRODUCTS, SALES, TARGETS, ROLES, ...)
├── app/
│   ├── store.ts                # Redux store utama + tipe RootState & AppDispatch
│   └── hooks.ts                # Typed hooks: useAppDispatch & useAppSelector
├── config/
│   ├── themeConfig.ts          # appName, default tema/bahasa/satuan mata uang, palet warna, chart palette, grid, limit
│   ├── chartSetup.ts           # Registrasi global Chart.js + helper warna teks/grid sesuai Dark/Light mode
│   └── i18n.ts                 # Inisialisasi i18next + react-i18next, sinkron dengan localforage & locale dayjs
├── locales/
│   ├── id/translation.json     # Kamus Bahasa Indonesia
│   └── en/translation.json     # Kamus Bahasa Inggris (struktur key harus identik dengan id)
├── components/
│   ├── charts/
│   │   ├── LineChartCard.tsx   # Line Chart reusable { title, data, heightClass? }
│   │   ├── BarChartCard.tsx    # Bar Chart reusable { title, data, heightClass?, className? }
│   │   └── DoughnutChartCard.tsx # Doughnut Chart reusable { title, data, heightClass?, className? }
│   ├── common/
│   │   ├── Button.tsx          # Tombol standar (primary, secondary, outline, danger, ghost)
│   │   ├── Input.tsx           # Input teks/angka/password/date (hasError & dark mode)
│   │   ├── Select.tsx          # Dropdown dengan mode searchable, limit data, & opsi statis
│   │   ├── Textarea.tsx        # Textarea standar (hasError & dark mode)
│   │   ├── FormField.tsx       # Wrapper field form (Label, Required *, charCount/maxLength, Helper, Error)
│   │   ├── LanguageSwitch.tsx  # Toggle switch bahasa (ID | EN) setinggi h-8 (klik di mana saja langsung berpindah)
│   │   ├── Modal.tsx           # Modal responsif via createPortal(..., document.body)
│   │   ├── TablePageHeader.tsx # Header standar tabel (Ikon, Judul h1, Subtitle, Tambah opsional, Refresh, Ekspor, Limit)
│   │   ├── Tooltip.tsx         # Tooltip reusable (hover & keyboard focus)
│   │   └── Spinner.tsx         # Indikator loading
│   ├── grid/
│   │   ├── DataGrid.tsx        # Wrapper AG-Grid v36+ (Theming API Balham Light/Dark, double-click row, aksi pinned kanan)
│   │   ├── SelectFloatingFilter.tsx # Floating filter <select> untuk kolom bernilai tetap
│   │   └── gridFilters.ts      # createDateFilterProps (yyyy-mm-dd) & createSelectFilterProps
│   └── navigation/
│       ├── Navbar.tsx          # Topbar sticky h-14, seluruh kontrol seragam h-8
│       └── Sidebar.tsx         # Navigasi samping (w-60 / w-16 collapse) & drawer mobile (w-64 max-w-[80vw])
├── features/
│   ├── auth/                   # authTypes, authSlice (initializeAuth, login, logout, changePassword), authService, ChangePasswordModal
│   ├── ui/uiSlice.ts           # isSidebarCollapsed, isMobileSidebarOpen, themeMode, language, currencyUnit
│   ├── users/                  # usersTypes, usersSlice, UserModal (2–8 field), UserImportModal
│   ├── products/               # productsTypes, productsSlice
│   ├── sales/                  # salesTypes (SaleRecord, SaleOrderStatus, SALE_ORDER_FLOW), salesSlice (fetch, create, import, void, advance status)
│   ├── targets/                # targetsTypes (TargetRecord bulanan), targetsSlice
│   ├── roles/                  # rolesTypes (ROLE_MODULES, PermissionAction, RolePermissionsMap), rolesSlice
│   ├── activityLogs/           # activityLogsTypes, activityLogsSlice, ActivityLogDetailModal (read-only)
│   └── [moduleName]/           # Pola modul baru: [module]Types.ts, [module]Slice.ts, [module]Modal.tsx, [module]ImportModal.tsx
├── layouts/
│   ├── AuthLayout.tsx          # Header absolut (logo favicon + appName, LanguageSwitch, tema), dot-matrix bg, form presisi tengah
│   └── AdminLayout.tsx         # h-screen overflow-hidden, Sidebar + Navbar + main overflow-y-auto
├── pages/
│   ├── NotFoundPage.tsx        # Halaman 404 (rute *)
│   ├── auth/
│   │   ├── InitialAuthPage.tsx # Splash: logo favicon, appName, Spinner (tanpa progress bar)
│   │   └── LoginPage.tsx       # Kartu login split 2 kolom (brand showcase + form, show/hide password)
│   └── admin/
│       ├── DashboardPage.tsx   # Header 68px, KPI (Pendapatan vs Target, Pesanan, AOV), grafik harian, Status Pesanan, penjualan terbaru
│       ├── reports/ReportsPage.tsx # Laporan analitik (preset periode, ringkasan analis, 4 tab, ekspor PDF/Excel)
│       ├── settings/SettingsPage.tsx # Umum, Tampilan (tema, bahasa, satuan mata uang), Preferensi
│       ├── users/UsersListPage.tsx   # Pola List + Modal
│       ├── products/           # ProductsListPage, ProductFormPage, ProductDetailPage, ProductImportPage (pola halaman penuh)
│       ├── sales/              # SalesListPage, SalesFormPage (line items), SalesDetailPage (timeline + status), SalesImportPage
│       ├── targets/            # TargetsListPage (grid kartu 12 bulan), TargetFormModal
│       ├── roles/              # RolesListPage, RoleFormPage, RoleDetailPage (matriks izin)
│       ├── activityLogs/ActivityLogsListPage.tsx # Tabel read-only + modal detail
│       └── [moduleName]/       # [Module]ListPage, [Module]FormPage, [Module]DetailPage, [Module]ImportPage
├── routes/
│   ├── AppRoutes.tsx           # Seluruh rute lazy + <Suspense fallback={<RouteFallback/>}>
│   ├── ProtectedRoute.tsx      # Guard rute wajib login
│   └── GuestRoute.tsx          # Guard rute publik (redirect ke dashboard jika sudah login)
├── styles/
│   └── index.css               # Tailwind v4, CSS Variables, override AG-Grid, custom thin scrollbar
├── utils/
│   ├── alert.ts                # Helper SweetAlert2 Custom UI & toast kanan-bawah
│   ├── currency.ts             # formatIdrByUnit, formatSignedIdrByUnit, scaleIdrForChart, getUnitStatementLabel
│   ├── date.ts                 # formatDate, formatDateTime, formatRelativeTime, formatForInput, formatFileTimestamp
│   ├── excelExport.ts          # Ekspor data tabel ke .xlsx terformat
│   ├── excelImport.ts          # Parse .xlsx & unduh template (sheet Referensi + dataValidation)
│   ├── reportExport.ts         # Laporan komprehensif: exportComprehensivePdfReport (jsPDF) & exportComprehensiveReport (ExcelJS multi-sheet)
│   ├── validation.ts           # INPUT_LIMITS, INPUT_PATTERNS, sanitizer, validator terjemahan
│   └── storage.ts              # Wrapper typed localforage + STORAGE_KEYS
├── App.tsx                     # BrowserRouter + DocumentTitleSync + AppRoutes, dispatch initializeAuth()
└── main.tsx
```

> Hapus sisa template Vite yang tidak terpakai (`src/App.css`, `src/index.css`, `src/assets/*`) agar struktur tetap bersih.

## 3. Konfigurasi Tema, Branding, Multi-Bahasa, Waktu, Mata Uang, Ekspor/Impor, Validasi & Komponen UI

### A. Theme Config, Branding & Palet Executive Slate & Teal (`src/config/themeConfig.ts` & `src/styles/index.css`)

1. **Type exports** dari `themeConfig.ts`:
   - `ThemeMode = 'light' | 'dark'`
   - `LanguageCode = 'id' | 'en'`
   - `CurrencyUnit = 'full' | 'thousand' | 'million' | 'billion'`
   - `DataLimit = 100 | 300 | 500 | 1000 | 5000 | 'ALL'`
2. **`themeConfig`** (`as const`):
   - **`appName: 'Capy Admin Panel'`**: satu-satunya sumber nama aplikasi. Dipakai di Sidebar, AuthLayout, LoginPage, InitialAuthPage, judul tab, `alt` logo, dan header/creator file ekspor. **Jangan hard-code nama aplikasi** di komponen.
   - `defaultThemeMode: 'light'` (disimpan di localforage `'ui_theme_mode'`), `defaultLanguage: 'id'`, dan `defaultCurrencyUnit: 'million'`.
   - `colors` memakai palet **Executive Slate & Teal**:
     - Warna utama: `primary: '#0f766e'` (`#14b8a6` di Dark Mode), `primaryHover: '#115e59'`, `secondary: '#334155'`, `accent: '#0284c7'`, `success: '#059669'`, `warning: '#d97706'`, `danger: '#e11d48'`.
     - **Light Mode anti-silau**: jangan pakai `#ffffff` murni. Kanvas `background: '#e6ebe9'`, permukaan kartu/sidebar/navbar `surface: '#f5f7f6'`, `textMain: '#1e293b'`, `textMuted: '#526071'`, `border: '#d2dbd8'`.
     - **Dark Mode**: `background: '#0c111d'`, `surface: '#151c2c'`, `textMain: '#f8fafc'`, `textMuted: '#94a3b8'`, `border: '#1e293b'`.
   - `chartColors: ['#0f766e', '#0284c7', '#d97706', '#4f46e5', '#e11d48'] as const`, juga dipakai untuk segmen bar distribusi.
   - `grid: { rowHeight: 36, headerHeight: 40 }` (tema AG-Grid **fixed `themeBalham`**).
   - `paginationLimits: [100, 300, 500, 1000, 5000, 'ALL'] as const`.
3. **Logo & Favicon**:
   - `public/favicon.svg` (logo Capybara) dipakai sebagai favicon (`<link rel="icon" type="image/svg+xml" href="/favicon.svg">`).
   - Logo yang sama tampil di seluruh shell dengan `<img src="/favicon.svg" alt={themeConfig.appName} className="h-8 w-8 rounded-lg" />` (`h-9 w-9` di LoginPage). Lokasinya: Sidebar (desktop & drawer mobile, dengan caption "Workspace"), header AuthLayout, LoginPage, dan InitialAuthPage.
   - **Dilarang memakai badge huruf/inisial** (mis. kotak gradien "A") sebagai pengganti logo.
4. **Tipografi**: Google Font **Plus Jakarta Sans** (400–800) dengan `preconnect` di `index.html`.
5. **Dark/Light Mode (Tailwind v4) & Scrollbar**:
   - Pakai plugin `@tailwindcss/vite` dan konfigurasi CSS-first di `src/styles/index.css`, tanpa `tailwind.config.ts`:
     ```css
     @import "tailwindcss";
     @custom-variant dark (&:where(.dark, .dark *));
     ```
   - Terapkan **custom thin scrollbar** (`6px`, rounded pill, track transparan, adaptif Light & Dark).

### B. Judul Tab Dinamis (`DocumentTitleSync` di `src/App.tsx`)

- `DocumentTitleSync` diletakkan di dalam `<BrowserRouter>` sebelum `<AppRoutes />`. Komponen ini mengisi judul tab **otomatis** tanpa perlu set manual per halaman.
- Cara kerjanya:
  - Membaca teks `<h1>` aktif (`document.querySelector('main h1, h1')`).
  - Mengisi `document.title` dengan format **`<Judul Halaman> - <appName>`**, mis. `Laporan - Capy Admin Panel`.
  - Jika tidak ada `<h1>`, judul tab cukup `appName`.
- `MutationObserver` pada `document.body` (`childList`, `subtree`, `characterData`) menyinkronkan ulang judul saat konten lazy dimuat. Effect di-reset ketika `pathname` atau `i18n.language` berubah, sehingga judul ikut berganti bahasa.
- **Konvensi wajib**:
  - Setiap halaman memiliki **tepat satu `<h1>`** berisi judul halaman yang sudah diterjemahkan. Biasanya `<h1>` ini berasal dari `TablePageHeader` atau header 68px pada Form/Detail/Import/Dashboard/Reports/Settings/Targets, LoginPage, dan NotFoundPage.
  - Pada splash `InitialAuthPage`, `appName` jangan ditaruh sebagai `<h1>` agar judul tab tidak terduplikasi. Pakai elemen non-heading (`<p>`/`<div>`).

### C. Multi-Bahasa (`i18next`) & Status `isActive: 'Y' | 'N'`

1. **Konfigurasi**:
   - `id` (default) dan `en` disimpan di localforage `'ui_language'` dan disinkronkan dengan `dayjs.locale(lang)`.
   - Pemilih bahasa memakai **`LanguageSwitch.tsx`** (`ID | EN`, `h-8`, satu tombol `role="switch"` yang langsung berpindah `id` ↔ `en` saat diklik di area mana saja) di Navbar, AuthLayout, dan SettingsPage.
2. **Namespace kunci terjemahan** (struktur `id` dan `en` wajib identik): `app`, `nav`, `auth`, `common`, `table`, `status`, `errors`, `validation`, `import`, `dashboard`, `users`, `products`, `sales` (termasuk `sales.orderStages.*`), `targets`, `reports` (termasuk `reports.presets.*`, `reports.aov`), `roles`, `activityLogs`, `settings` (termasuk `settings.currencyUnits.*`), `notFound`.
3. **Aturan terjemahan**:
   - **Tidak boleh ada teks UI hard-code**, termasuk label tombol (mis. "Ekspor"), nama sheet, header PDF/XLSX ("Diekspor", "Metrik Analitik"), dan `alt` gambar. Semua teks lewat `t(...)` atau `themeConfig.appName`.
   - Key yang tidak ditemukan tidak boleh tampil mentah di UI (mis. `REPORTS.KPIAOV`). Setiap key baru wajib ditambahkan ke **kedua** file locale.
   - `app.name` harus selaras dengan `themeConfig.appName`, atau cukup gunakan `themeConfig.appName` langsung.
4. **Standar field `isActive` (`'Y' | 'N'`)**:
   - Seluruh entitas memakai **`isActive: 'Y' | 'N'`**. Khusus modul Penjualan, `'N'` berarti **Void**.
   - Di UI, `'Y'` diterjemahkan dengan `t('status.active')` (`Aktif` / `Active`) dan `'N'` dengan `t('status.inactive')` (`Nonaktif` / `Inactive`).

### D. Tanggal & Waktu dengan `Day.js` (`src/utils/date.ts`)

- Aktifkan plugin `relativeTime`, `utc`, `timezone`, dan `localizedFormat`, serta locale `id` & `en`.
- Fungsi standar: `formatDate`, `formatDateTime`, `formatRelativeTime` (`fromNow()`), `formatForInput`, dan `formatFileTimestamp` (`YYYYMMDD_HHmmss`).
- Navbar menampilkan tanggal & jam live (`dddd, DD MMM YYYY · HH:mm:ss`) dengan `tabular-nums` dan `setInterval` 1 detik.

### E. Satuan Mata Uang (`src/utils/currency.ts` & `uiSlice.currencyUnit`)

1. **State**:
   - `ui.currencyUnit: CurrencyUnit` dengan default `themeConfig.defaultCurrencyUnit` (`'million'`), diubah lewat action `setCurrencyUnit`.
   - Simpan pilihan ke localforage (kunci `'ui_currency_unit'` di `STORAGE_KEYS`) agar tidak kembali ke default setelah reload.
2. **Helper wajib** (semua angka memakai `toLocaleString('id-ID')`):

   | Fungsi | Keluaran |
   | :--- | :--- |
   | `formatIdrByUnit(amountIdr, unit, lang)` | `full` → `Rp 1.234.567`; `thousand` → `Rp 1,2 Rb` (`K` di en); `million` → `Rp 1,2 Jt` (`M` di en); `billion` → `Rp 1,23 M` (`B` di en) |
   | `formatSignedIdrByUnit(...)` | Sama seperti di atas dengan prefix `+` / `-` (untuk varians/selisih) |
   | `scaleIdrForChart(amountIdr, unit)` | Angka untuk data grafik: `full` dibulatkan, `/1e3` (1 desimal), `/1e6` (2 desimal), `/1e9` (3 desimal) |
   | `getUnitStatementLabel(unit, lang)` | Label pernyataan satuan, mis. `Dalam Jutaan Rupiah` / `In Millions IDR` |

3. **Pemakaian**:
   - **Seluruh nominal uang** di Dashboard, Laporan, dan modul lain wajib memakai `formatIdrByUnit` / `formatSignedIdrByUnit`, termasuk "Sisa", daftar pelanggan teratas, transaksi void, dan harga. **Jangan menulis `Rp ${n.toLocaleString()}` manual.**
   - Data grafik memakai `scaleIdrForChart`.
   - Header Dashboard dan Laporan menampilkan **pill label satuan** (`getUnitStatementLabel`). Judul grafik, tabel, dan ekspor diberi akhiran `"<judul> (<label satuan>)"`.
4. **Pengaturan**: pemilih satuan ada di kartu **Tampilan** pada `SettingsPage`. Bentuknya `FormField` dengan label `settings.currencyUnit` dan helper `settings.currencyUnitHint`, berisi `Select` statis dengan urutan opsi `million`, `thousand`, `billion`, `full`.

### F. Ekspor & Impor Excel dengan `ExcelJS` (`excelExport.ts` & `excelImport.ts`)

1. **Ekspor tabel (`excelExport.ts`)**:
   - Abaikan kolom `actions` dan format `isActive` ke teks terjemahan.
   - Header berwarna `themeConfig.colors.primary`, sel diberi border, dan lebar kolom _auto-fit_.
   - Tombol Ekspor wajib menampilkan `isLoading={isExporting}` (_disabled_ + spinner).
2. **Impor (`excelImport.ts`)**:
   - Sediakan **Unduh Template `.xlsx`**. Setiap kolom yang memiliki pilihan tetap (mis. `role`, `category`, `unit`, `paymentMethod`) **maupun** merujuk ke data master/menu lain di aplikasi (mis. `productName` dari menu Produk, `role` dari menu Peran, atau field relasi yang di form memakai `<Select>`) **wajib** mengisi properti `options` pada `ImportTemplateColumn` agar otomatis masuk ke sheet **`Referensi`** dan mendapat **`dataValidation`** (`type: 'list'`, `errorStyle: 'stop'`) di baris `2–500`.
   - Untuk data referensi dinamis dari menu lain (contoh: daftar produk pada `SalesImportPage`), muat data master saat halaman dibuka (mis. `fetchProducts('ALL')`, serta fallback fetch saat klik Unduh Template jika store masih kosong), isi `options` dari data aktif (atau semua data jika belum ada yang aktif), dan petakan kembali ID relasinya (mis. `productId`) saat menyimpan hasil impor.
   - Data hasil unggahan wajib tampil di **tabel pratinjau yang bisa diedit inline**, lengkap dengan validasi real-time per baris dan tombol hapus baris sebelum disimpan.

### G. Ekspor Laporan PDF & Excel Multi-Sheet (`src/utils/reportExport.ts`)

1. **Parameter bersama** `ExportComprehensiveReportParams`:
   - `filenamePrefix` dan `title`.
   - `periodSummary: { label, value }[]`.
   - `barChartData` + `barChartTitle`, dan `doughnutChartData` + `doughnutChartTitle`.
   - `sheets: ReportSheetTable[]`, dengan tiap elemen berbentuk `{ name, title?, headers, rows, totalRow?, colWidths? }`.
2. **`renderChartToPngBase64(type, data, title, w, h)`** merender Chart.js di canvas _off-screen_ (latar putih, `animation: false`). Hasil PNG-nya disematkan ke PDF maupun XLSX.
3. **`exportComprehensivePdfReport(params)`**:
   - Dibuat di browser dengan jsPDF: `new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })`, margin 14mm.
   - Banner teal (`#0f766e`) berisi judul dan baris `"${appName}  |  <label diekspor>: <formatDateTime>"`.
   - Tabel ringkasan `autoTable` 4 kolom (`theme: 'grid'`, head teal), lalu grafik bar (166×74mm) dan doughnut (97×74mm).
   - Satu `autoTable` per sheet, dengan `totalRow` sebagai `foot` (`#EDF1EF`). Halaman baru ditambahkan otomatis saat ruang habis.
   - Disimpan dengan `doc.save(\`${filenamePrefix}_${formatFileTimestamp()}.pdf\`)`, lalu memanggil `toastSuccess('table.exportPdfSuccess')` atau `toastError('table.exportPdfError')`.
4. **`exportComprehensiveReport(params)`** (ExcelJS):
   - Sheet pertama "Ringkasan & Grafik" berisi judul, tanggal ekspor, tabel Metrik/Nilai, dan gambar grafik.
   - Selanjutnya satu worksheet per `sheets[]` (nama maksimal 31 karakter), dengan header bergaya, baris total, dan lebar kolom otomatis 14–48.
   - `workbook.creator = themeConfig.appName`.
5. **Tombol ekspor laporan**:
   - Berupa dropdown primary **`Ekspor ▾`** (`isLoading={isExporting}`) yang menutup saat klik di luar atau tombol `Esc`.
   - Isinya dua item: **PDF** (`common.exportPdf`, `IoDocumentTextOutline`) dan **Excel** (`common.export`).
   - Nama file mengikuti pola `laporan_analitik_<preset>_YYYYMMDD_HHmmss.(pdf|xlsx)`.

### H. Tombol, Input, Validasi & Modal (`src/components/common/` & `src/utils/validation.ts`)

1. **`Button.tsx`**:
   - Ukuran: `size="sm"` `h-8`, `size="md"` `h-9`, `size="lg"` `h-10`.
   - Props: `variant`, `size`, `isLoading`, `leftIcon`, `rightIcon`, dengan efek tekan `active:scale-[0.98]`.
2. **`Input.tsx`, `Textarea.tsx` & `Select.tsx`**:
   - Tinggi standar `h-9`, mendukung `hasError`, `disabled`, dan dark mode.
   - `Select.tsx` mendukung `searchable` (default `true`). Pakai `searchable={false}` untuk dropdown statis seperti Limit Data dan Satuan Mata Uang.
3. **`FormField.tsx` & `validation.ts`**:
   - `FormField` mendukung `label`, `required`, `helperText`, `error`, serta counter `charCount` / `maxLength`.
   - `validation.ts` menyediakan:
     - `INPUT_LIMITS`.
     - `INPUT_PATTERNS`: nama boleh berisi huruf dan angka `\p{L}\p{N}`; email wajib `@` + domain; SKU berupa huruf kapital alfanumerik dengan `-`/`_`; teks aman menolak `< > \` { } $ ;`.
     - `sanitizeSku`.
     - `sanitizeIntegerInput`, dipakai bersama input `type="text" inputMode="numeric"` dan `placeholder="0"`.
   - Saat menyimpan (`isSaving`), bungkus field dengan `<fieldset disabled={isSaving}>` dan nonaktifkan `<Select>` serta tombol `Batal`.
4. **`Modal.tsx` & `Tooltip.tsx`**:
   - `Modal.tsx` dirender lewat `createPortal(..., document.body)` dengan backdrop `z-50`. Header-nya seragam (`icon`, `title`, `subtitle`, `border-t-2 border-t-teal-600`).
   - Modal/Form dibuka dengan `key` prop agar state ter-reset tanpa `setState` di `useEffect`.
   - `Tooltip.tsx` muncul saat _hover_ maupun _keyboard focus_ (`group-hover/tooltip` & `group-focus-within/tooltip`).

### I. Alert & Toast (`src/utils/alert.ts`)

- SweetAlert2 dengan `customClass` yang adaptif Dark/Light dan teks dari `i18next`.
- Toast (`toastSuccess`, `toastError`, `toastInfo`) wajib di `position: 'bottom-end'`, dengan `showCloseButton: true`, `timer: 3000`, dan `timerProgressBar: true`.
- Toast sebelum navigasi atau tutup modal wajib **non-blocking** (`void toastSuccess(...)`).

### J. Grafik & Visualisasi Distribusi (`chartSetup.ts`, `components/charts/`)

- Kartu grafik memakai aksen `border-t-2` dan header `bg-[#edf1ef]` / `dark:bg-slate-800/30`, grid horizontal tanpa garis vertikal, dan `cutout: '70%'` untuk Doughnut.
- **Distribusi/komposisi** (Status Pesanan, kontribusi produk) **tidak boleh memakai progress bar per item**. Gunakan:
  1. **Satu stacked bar 100%** (`h-2.5`, rounded, warna segmen dari `themeConfig.chartColors`, tooltip segmen `"<tahap>: <jumlah>"`).
  2. **Legend list** di bawahnya: titik warna, nama tahap, lalu `jumlah (persen%)` rata kanan.
  3. Baris footer opsional untuk data pengecualian (mis. **Void** berwarna rose).
- Progress bar tunggal hanya dipakai untuk **pencapaian terhadap target** (mis. Pendapatan vs Target, `h-2` gradien teal→emerald).

## 4. Arsitektur 2 Layout & Navigasi

### A. Auth Layout (`AuthLayout.tsx`, `InitialAuthPage.tsx`, `LoginPage.tsx`)

- **InitialAuthPage**: kartu splash terpusat berisi logo `favicon.svg`, `appName` (non-heading) dengan caption "Workspace", teks `app.initializing`, dan `<Spinner />`. **Tanpa progress bar.**
- **AuthLayout**:
  - Latar `#e6ebe9` / `#0c111d` dengan pola _dot-matrix_.
  - `<header>` `absolute inset-x-0 top-0`: logo favicon + `appName` di kiri; `LanguageSwitch` + toggle tema di kanan.
  - `<main>` `min-h-screen flex items-center justify-center`.
- **LoginPage**: kartu split 2 kolom. Panel kiri berisi _brand showcase_ Slate-Teal dengan logo; panel kanan berisi form dengan `<h1>` `auth.loginTitle`, toggle _show/hide password_, dan validasi inline.

### B. Admin Layout (`AdminLayout.tsx`, `Sidebar.tsx`, `Navbar.tsx`)

- **`AdminLayout.tsx`**: `h-screen overflow-hidden flex`, dengan `<main className="flex-1 overflow-y-auto overflow-x-hidden p-4">`.
- **`Sidebar.tsx`**:
  - Lebar `w-60` saat expanded dan `w-16` saat collapsed. Ikon `h-10 w-10 mx-auto` sejajar dengan logo `h-8 w-8`, dan link punya `title={label}` saat collapsed.
  - Latar `#f5f7f6` / `#151c2c`, dengan pill aktif `from-teal-600 to-emerald-600`.
  - Drawer mobile `w-64 max-w-[80vw]` dengan backdrop `bg-slate-950/60 backdrop-blur-xs`.
  - **Urutan menu Sidebar**:

    | No | Menu | Ikon | Rute |
    | :- | :--- | :--- | :--- |
    | 1 | Dashboard | `IoHomeOutline` | `/admin/dashboard` |
    | 2 | Produk | `IoCubeOutline` | `/admin/products` |
    | 3 | Penjualan | `IoReceiptOutline` | `/admin/sales` |
    | 4 | Target | `IoFlagOutline` | `/admin/targets` |
    | 5 | Laporan | `IoBarChartOutline` | `/admin/reports` |
    | 6 | **Pengaturan** *(dropdown)* | `IoSettingsOutline` | — |
    | 6.1 | ↳ Pengguna | `IoPeopleOutline` | `/admin/users` |
    | 6.2 | ↳ Peran & Izin | `IoShieldCheckmarkOutline` | `/admin/roles` |
    | 6.3 | ↳ Log Aktivitas | `IoDocumentTextOutline` | `/admin/activity-logs` |
    | 6.4 | ↳ Umum | `IoOptionsOutline` | `/admin/settings` |

  - Ikon menu memakai warna aksen lembut (`teal`, `sky`, `emerald`, `amber`, `indigo`) dan otomatis berubah menjadi `text-white` saat item aktif.

- **`Navbar.tsx`**:
  - Tinggi `h-14` dengan garis aksen gradien 2px.
  - Kontrol yang ada: toggle sidebar, jam live, `LanguageSwitch`, toggle tema, info user, **Ubah Kata Sandi** (`IoKeyOutline` → `ChangePasswordModal`), dan Logout.
  - Semua kontrol seragam **`h-8`**, masing-masing dibungkus `<Tooltip />`, dengan divider `h-5 w-px` antara grup preferensi dan grup akun.

### C. Daftar Rute (`AppRoutes.tsx`)

- Publik: `/auth/login` (GuestRoute).
- Terproteksi di bawah `/admin`:
  - `dashboard`, `users`, `activity-logs`, `reports`, `settings`, `targets`
  - `products`, `products/create`, `products/import`, `products/:id`, `products/:id/edit`
  - `sales`, `sales/create`, `sales/import`, `sales/:id` (tanpa edit; transaksi dibatalkan dengan **Void**)
  - `roles`, `roles/create`, `roles/:id`, `roles/:id/edit`
- `/` → `/admin/dashboard`, dan `*` → `NotFoundPage`.

## 5. Pola Manajemen Data, Header & Aturan Form

### A. Pembagian Pola Halaman

| Jenis Kebutuhan | Komponen | Kriteria & Spesifikasi |
| :--- | :--- | :--- |
| **Ringkasan Eksekutif** | `DashboardPage.tsx` | Header 68px: h1, pill bulan berjalan, pill satuan, tombol `Target` (outline) dan `+ Penjualan Baru`. **Baris KPI** (`lg:grid-cols-4`): kartu **Pendapatan vs Target** (2 kolom, badge %, progress bar pencapaian, sisa target), **Pesanan** (diproses vs selesai), dan **AOV**. **Baris 2**: BarChart pendapatan harian bulan berjalan + kartu **Status Pesanan** (stacked bar + legend + void). **Baris 3**: tabel 3 penjualan terbaru dengan tombol "Lihat semua". |
| **Laporan Analitik** | `ReportsPage.tsx` | Lihat §5C. |
| **Daftar Data Utama** | `[Module]ListPage.tsx` | `h-full flex flex-col`, dengan `TablePageHeader` di atas dan `DataGrid` (`flex-1`). |
| **Input Singkat (2–8 Field)** | `[Module]Modal.tsx` | Tanpa pindah rute dan **tanpa field `isActive`**. Impor memakai `[Module]ImportModal.tsx`. Contoh: Pengguna, Target. |
| **Input Rumit (> 8 Field / Line Items)** | `[Module]FormPage.tsx` | Rute `/create` dan `/:id/edit`, tanpa tombol kembali, tanpa field `isActive`. Setelah create kembali ke list; setelah edit kembali ke detail. Penjualan memakai editor _line items_. Wajib auto-fetch data bila dibuka langsung (deep-link/refresh) saat state Redux masih kosong dan tampilkan `<Spinner />` selama loading. |
| **Tampilan Rincian** | `[Module]DetailPage.tsx` | Peletakan field identik dengan FormPage. Dropdown **`Aksi ▾`** (`Ubah`, `Aktifkan/Nonaktifkan`, `Hapus`). Penjualan memakai `Lanjut Tahap` dan `Void`. Wajib auto-fetch data bila dibuka langsung (deep-link/refresh) saat state Redux masih kosong. |
| **Impor Halaman Khusus** | `[Module]ImportPage.tsx` | Untuk modul yang memiliki DetailPage, lengkap dengan pratinjau edit inline. |
| **Data Periodik (Kartu)** | `TargetsListPage.tsx` | Tanpa DataGrid: pemilih tahun dan grid 12 kartu bulan (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`). Header menampilkan total tahunan & bulan terisi. Validasi `targets.duplicatePeriod`. |
| **Matriks Izin** | `RoleFormPage` / `RoleDetailPage` | Matriks modul (`ROLE_MODULES`) × aksi (`view, create, edit, delete, void, advanceStatus, export, import`), sesuai `supportedActions` tiap modul. |
| **Pengaturan** | `SettingsPage.tsx` | 3 kartu: **Umum** (nama workspace, admin, email), **Tampilan** (tema, bahasa, satuan mata uang), **Preferensi** (notifikasi email, timeout sesi). Memakai `isSaving` dan `void toastSuccess`. |
| **Data Read-Only (Audit/Log)** | `ActivityLogsListPage.tsx` | `TablePageHeader` tanpa `onAdd`. Kolom aksi hanya berisi Detail (`IoEyeOutline`); _double-click_ membuka modal view-only. |

### B. Modul Penjualan & Alur Status Pesanan

- **Tipe**:
  - `PaymentMethod = 'Transfer' | 'Cash' | 'QRIS' | 'Card'`.
  - `SaleOrderStatus = 'created' | 'processing' | 'shipping' | 'delivered' | 'completed'`, dengan urutan di `SALE_ORDER_FLOW`.
- **`SaleRecord`**: `invoiceNo`, `saleDate`, `customerName`, `customerEmail`, `paymentMethod`, `items: SaleLineItem[]`, `totalAmount`, `notes`, `isActive` (`'N'` = Void), `orderStatus`, dan `timeline: SaleTimelineEntry[]` (`status`, `timestamp`, `actor`, `note`).
- **Detail**:
  - Menampilkan timeline pesanan.
  - Tombol **Lanjut ke tahap berikutnya** (`getNextSaleStatus`) membuka `Modal` dengan catatan opsional.
  - **Void** wajib dikonfirmasi lewat SweetAlert2.
- **Label tahap** diambil dari `sales.orderStages.*`.

### C. Halaman Laporan (`ReportsPage.tsx`)

- **Header 68px**:
  - h1 dengan pill satuan mata uang.
  - Preset periode `ReportPreset = 'monthly' | 'quarterly' | 'semester' | 'annual' | 'custom'` (default `semester`), dengan Select bulan/kuartal/semester/tahun, atau 2 input tanggal untuk `custom`.
  - Tombol dropdown `Ekspor ▾` (PDF / Excel).
- **Strip Ringkasan Analis** (`border-l-sky-500`, 4 kolom):
  1. Realisasi vs Target (varians, % pencapaian, jumlah transaksi).
  2. Momentum %.
  3. Anomali: periode di bawah target, atau `allHitTarget`.
  4. Rasio Void (jumlah/total invoice + nilai void).
- **4 Tab** (`ReportTab`):

  | Tab | Isi |
  | :--- | :--- |
  | `charts` | Bar pendapatan vs target + kartu perbandingan YoY |
  | `productsCustomers` | Kontribusi produk (stacked bar 100% + daftar peringkat) + pelanggan teratas |
  | `paymentsVoid` | Doughnut metode pembayaran + daftar transaksi void |
  | `table` | Tabel periode: periode, transaksi, pendapatan, target, varians, pencapaian, **AOV** (`reports.aov`), dan pertumbuhan, dengan footer total |

- **Sheet ekspor**: Rincian Periode, Analisis Produk, Pelanggan Teratas, Metode Pembayaran, Transaksi Void, Detail Penjualan Live. Nama sheet berasal dari i18n.

### D. Standar Header Halaman (`TablePageHeader.tsx` & Header Detail/Form/Import/Dashboard/Laporan)

- Seluruh header memakai kartu **`shrink-0 md:h-[68px] min-h-[68px]`** dengan `border-l-4 border-l-teal-600`, latar gradien `from-teal-50/70 via-[#f5f7f6] to-sky-50/50`, dan **`<h1>` judul halaman** (sumber judul tab).
- **Props `TablePageHeader`**: `{ title, subtitle, icon?, dataLimit, onLimitChange, onImport?, onExport, onRefresh, onAdd?, isLoading?, isExporting?, addLabel? }`.
- **Urutan toolbar kanan**:
  1. Dropdown `+ Tambah ▾` (**Tambah Manual** & **Impor Excel**).
  2. `Muat Ulang`.
  3. `Ekspor Excel` (`isLoading={isExporting}`).
  4. Limit Data: `100 data` … `5000 data` dan `Semua data` (`common.dataUnit` / `common.allData`).

## 6. Spesifikasi AG-Grid v36+ (`src/components/grid/DataGrid.tsx`)

1. **Inisialisasi & Theming API Balham**:
   - Panggil `ModuleRegistry.registerModules([AllCommunityModule])`.
   - **Light Mode**: `themeBalham.withPart(colorSchemeLight).withParams({ backgroundColor: '#f5f7f6', headerBackgroundColor: '#edf1ef', oddRowBackgroundColor: '#eff3f1', borderColor: '#d2dbd8' })`.
   - **Dark Mode**: `.withPart(colorSchemeDark).withParams({ backgroundColor: '#0f172a', headerBackgroundColor: '#151c2c', oddRowBackgroundColor: '#131b2e', borderColor: '#1e293b', chromeBackgroundColor: '#151c2c' })`.
2. **Filter**:
   - Sembunyikan ikon corong (`.ag-floating-filter-button`, `.ag-header-cell-filter-button`) dan sejajarkan `.ag-floating-filter-body` di tengah secara vertikal.
   - Kolom tanggal memakai `createDateFilterProps` (`yyyy-mm-dd`).
   - Kolom bernilai tetap (`isActive`, `role`, `module`, `orderStatus`, `paymentMethod`) memakai `createSelectFilterProps`.
3. **Tag & Kolom Aksi**:
   - Pill berwarna **hanya** di kolom `isActive` (dan status pesanan di modul Penjualan).
   - Kolom `Aksi`: `pinned: 'right'`, `width: 132`, tanpa filter/sort, dengan tombol `h-7 w-7 p-0!` untuk Detail, Edit, **Gembok** (`IoLockClosedOutline` / `IoLockOpenOutline` + konfirmasi), dan Hapus.
4. **Interaksi & Ruang**: `onRowDoubleClick` membuka Detail atau Modal Edit. Ukuran default `flex-1 min-h-[380px]`.

## 7. State Management, Storage, Axios & Keamanan

### A. LocalForage (`src/utils/storage.ts`)

- Wrapper generik `getItem<T>`, `setItem<T>`, `removeItem`, dan `clear` dengan `localforage.config({ name: 'CapyAdminPanel', storeName: 'admin_store' })`.
- **`STORAGE_KEYS`**: `auth_token`, `auth_user`, `ui_theme_mode`, `ui_language`, `ui_table_limit`, `ui_currency_unit`, `ui_device_id`.

### B. Axios (`src/api/axiosInstance.ts` & `endpoints.ts`)

- `baseURL`: `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'`.
- `endpoints.ts` memuat konstanta lengkap untuk **setiap** modul (`AUTH`, `DASHBOARD`, `USERS`, `ROLES`, `PRODUCTS`, `SALES`, `TARGETS`, `ACTIVITY_LOGS`, `REPORTS`, `SETTINGS`, `UPLOADS`).
- **Request Interceptor** menyisipkan `Authorization: Bearer ${token}`, `Accept-Language: ${lang || 'id'}`, dan `X-Device-Id` (FingerprintJS `visitorId` dengan fallback `localforage`).
- **Response Interceptor**:
  - `401` (kecuali `/auth/login`): bersihkan sesi, tampilkan `alertError`, lalu redirect ke `/auth/login`.
  - `403`: `toastError` pesan backend atau `errors.forbidden` tanpa logout.
  - `422` / `409`: `toastError(extractApiErrorMessage(error))` untuk menampilkan detail error validasi backend.
  - `500+` / Network Error: `toastError` yang aman, tanpa mengekspos detail internal.
- Setiap asyncThunk menyertakan **mock data fallback** agar aplikasi bisa langsung dicoba dengan `bun run dev`.

### C. Linting (`oxlint`) & Keamanan XSS

- Hindari `setState` sinkron di `useEffect` (gunakan `key` prop) dan `new Date()` langsung di JSX.
- Andalkan _auto-escaping_ JSX. **Dilarang** memakai `dangerouslySetInnerHTML`.
- Hapus file mati yang tidak di-route (mis. halaman lama yang sudah digantikan).

## 8. Prompt Siap Pakai untuk AI Coding Assistant

```markdown
Buatkan source code lengkap proyek Web Admin "Capy Admin Panel" menggunakan React 19 + Vite 8 + TypeScript 7 dengan runtime & package manager Bun berdasarkan spesifikasi berikut:

1. Tech Stack, Linting & Runtime:
   - Bun (`bun create vite ... --template react-ts`, `bun install`, `bun run dev`).
   - TypeScript `strict: true`, `verbatimModuleSyntax: true`, `"paths": { "@/*": ["./src/*"] }` tanpa `baseUrl`. Linter `oxlint` (tanpa `setState` sinkron di `useEffect`, tanpa `dangerouslySetInnerHTML`).
   - Redux Toolkit + typed hooks, Axios (interceptor token, bahasa, error 401/403/500+), LocalForage (typed wrapper + STORAGE_KEYS), react-router-dom v7 (lazy routes, Protected/Guest Route, `/` → dashboard, `*` → NotFoundPage).
   - Tailwind CSS v4 (`@tailwindcss/vite`, `@custom-variant dark`), font Plus Jakarta Sans, AG-Grid v36+ (Theming API `themeBalham` + `withParams`), ExcelJS (ekspor/impor dengan pratinjau edit + sheet `Referensi`), jsPDF + jspdf-autotable (ekspor PDF laporan di browser), SweetAlert2 (toast kanan-bawah closeable), Chart.js + react-chartjs-2, i18next (`id` & `en`), dayjs, dan Ionicons 5 (`react-icons/io5`).

2. Branding, Tema & Komponen UI:
   - `themeConfig.appName = 'Capy Admin Panel'` sebagai satu-satunya sumber nama aplikasi. Logo Capybara di `public/favicon.svg` dipakai untuk favicon, Sidebar, AuthLayout, LoginPage, dan InitialAuthPage (tanpa badge huruf).
   - Judul tab dinamis via `DocumentTitleSync` di App.tsx: membaca `<h1>` aktif dengan MutationObserver, format `<Judul Halaman> - <appName>`. Setiap halaman wajib memiliki tepat satu `<h1>`.
   - Palet Executive Slate & Teal (Primary `#0f766e` / `#14b8a6`), Light Mode anti-silau (`#e6ebe9` / `#f5f7f6`), Dark Mode (`#0c111d` / `#151c2c`), dan custom thin scrollbar 6px.
   - Komponen `src/components/common/`: Button, Input, Textarea, Select (searchable), FormField (charCount/maxLength), LanguageSwitch, Modal (createPortal), TablePageHeader (h1, onAdd opsional), Tooltip, Spinner.
   - `validation.ts` (INPUT_LIMITS, INPUT_PATTERNS, sanitizeSku, sanitizeIntegerInput). Saat menyimpan, pakai `<fieldset disabled={isSaving}>` dan `void toastSuccess(...)`.
   - Satuan mata uang (`CurrencyUnit` full/thousand/million/billion, default million) di `uiSlice` dan dipersist di localforage. Semua nominal memakai `formatIdrByUnit`, grafik memakai `scaleIdrForChart`, dan pill label satuan memakai `getUnitStatementLabel`. Pemilihnya ada di SettingsPage > Tampilan.
   - Tanpa teks hard-code: semua label, termasuk header/nama sheet PDF/XLSX, lewat i18n. Key id/en harus identik.

3. Layout & Navigasi:
   - AuthLayout (dot-matrix, header absolut) + InitialAuthPage (logo, appName non-heading, Spinner tanpa progress bar) + LoginPage (split 2 kolom, show/hide password).
   - AdminLayout (`h-screen overflow-hidden`) + Sidebar: Dashboard, Produk, Penjualan, Target, Laporan, dan dropdown Pengaturan (Pengguna, Peran & Izin, Log Aktivitas, Umum). Navbar h-14 dengan kontrol h-8 + Tooltip, jam live, Ubah Kata Sandi, dan Logout.

4. Halaman & Data:
   - `isActive: 'Y' | 'N'` (Aktif/Nonaktif; di Penjualan `'N'` = Void). Jangan masukkan `isActive` ke Form; ubah status lewat tombol gembok dengan konfirmasi.
   - Header seragam 68px (`border-l-4 border-l-teal-600`). TablePageHeader berisi `+ Tambah ▾`, `Muat Ulang`, `Ekspor Excel`, dan Limit (`100 data` … `Semua data`).
   - AG-Grid: tanpa ikon corong, filter tanggal-only, SelectFloatingFilter, pill hanya untuk status, onRowDoubleClick, `flex-1`.
   - Input 2–8 field memakai Modal; input > 8 field atau line items memakai FormPage/DetailPage (`Aksi ▾`)/ImportPage. Log Aktivitas read-only memakai modal detail.
   - Penjualan: alur `created → processing → shipping → delivered → completed` dengan timeline, modal lanjut tahap, dan Void (tanpa edit/hapus).
   - Target: grid 12 kartu bulan per tahun + TargetFormModal. Peran & Izin: matriks modul × aksi.
   - Dashboard: KPI Pendapatan vs Target (progress pencapaian), Pesanan, dan AOV; grafik harian; Status Pesanan berupa SATU stacked bar 100% + legend (jumlah & %) + baris void (bukan progress bar per tahap); tabel penjualan terbaru.
   - Laporan: preset periode (bulanan/kuartal/semester/tahunan/custom), strip ringkasan analis, 4 tab (grafik, produk & pelanggan, pembayaran & void, tabel periode dengan AOV), serta dropdown Ekspor PDF (jsPDF A4 landscape + grafik + tabel) dan Excel multi-sheet.
   - Sertakan mock data fallback di setiap asyncThunk agar seluruh fitur langsung berjalan dengan `bun run dev`.
```
