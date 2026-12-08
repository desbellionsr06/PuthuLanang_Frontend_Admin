# 🎋 Puthu Lanang Malang — Dashboard Web Admin Management System

> **Ujian Akhir Semester (UAS) — Pemrograman Mobile (`VTS50032`)**  
> **Fakultas Vokasi, Universitas Brawijaya** · **Semester Ganjil 2026**  
> Dashboard Manajemen Operasional Berbasis Web (**Next.js 16 App Router + TypeScript + Auth.js v5**) yang terhubung langsung ke Backend Railway (`https://puthulanangbackend-production.up.railway.app`) dan tersinkronisasi secara real-time dengan Aplikasi Mobile Flutter **Puthu Lanang Celaket Malang (Est. 1935)**.

---

## 👥 Anggota Kelompok & Pembagian Tugas

| No | Nama Anggota | Akun GitHub | Peran & Pembagian Tugas Utama |
| :-: | :--- | :--- | :--- |
| 1 | **Muhammad Rendy Ramadhani** | `@Rendirmdhnii` | **Full-Stack Developer — Auth, User Management & Order History**: Integrasi login admin & sesi Bearer JWT (`/api/auth/user-login`, `/api/auth/manager-token`), modal Profil & Ubah Password Admin (`/api/auth/me`, `/api/auth/profile`, `/api/auth/change-password`), Manajemen Pelanggan & Drawer Riwayat Pesanan per Pelanggan (`/admin/users` → `/api/admin/users`, `/api/admin/users/:id/orders`), integrasi filter status & pembaruan status pesanan termasuk `Menunggu Pembayaran` (`/api/admin/orders`), serta penghapusan data dummy/mock. |
| 2 | **Desbellion Seccar** | `@desbellionsr06` | **Full-Stack Developer — Menu, AI & Payment Integration**: CRUD Katalog Menu (`/admin/kelola`), integrasi upload Cloudinary, dashboard Verifikasi AI Manajer (`/admin/ai-verification`), Midtrans Snap, serta deployment Backend Railway. |
| 3 | **Rayhan Kurnia** | `@rayhankurnia18-arch` | **Frontend & UI/UX Developer**: Desain antarmuka *Heritage Dark Wood*, grafik penjualan (`Recharts`), tata letak responsif Web Admin, *skeleton loaders*, dan animasi interaksi. |

---

## 🔗 Ekosistem Repositori & Production URL

| Komponen | Stack | Repositori / Endpoint Live |
| :--- | :--- | :--- |
| **Backend REST API (Live)** | Express.js + TypeScript + MySQL 8 | `https://puthulanangbackend-production.up.railway.app` · [PuthuLanang_Backend](https://github.com/desbellionsr06/PuthuLanang_Backend) |
| **Dashboard Web Admin** | Next.js 16 (App Router) + Auth.js v5 | [PuthuLanang_Frontend_Admin](https://github.com/desbellionsr06/PuthuLanang_Frontend_Admin) |
| **Aplikasi Mobile Pelanggan** | Flutter (Clean Architecture + MVVM) | [PuthuLanang_Frontend_Mobile](https://github.com/desbellionsr06/PuthuLanang_Frontend_Mobile) |

---

## 📌 Deskripsi Proyek & Fitur Utama

**Puthu Lanang Frontend Admin** menyediakan panel kendali terpusat bagi peran **Owner / Kasir / Manajer** untuk memantau pesanan masuk dari aplikasi Flutter secara real-time, mengelola akun pelanggan beserta riwayat belanjanya, memverifikasi keluaran AI, serta mengelola katalog jajanan.

### 1. 🔐 Autentikasi Admin, Profil & Keamanan Akun (Bearer JWT)
- **Dual Login Support (`/login`)**: Mendukung login menggunakan kredensial akun admin langsung ke backend Railway (`POST /api/auth/user-login` khusus role `owner`/`cashier`/`manager`) maupun **Google OAuth** (*whitelist* email `ADMIN_ALLOWED_EMAILS`) yang ditukar menjadi JWT via `POST /api/auth/manager-token`.
- **Proteksi Rute 2 Lapis**: `src/proxy.ts` (middleware Next.js 16) dan validasi sesi server di `src/app/admin/layout.tsx`.
- **Header `Authorization: Bearer <token>` Wajib**: Seluruh request terproteksi di `src/lib/adminApi.ts` menyertakan Bearer JWT dengan auto-refresh sekali saat menerima status `401`.
- **Modal Profil & Keamanan Akun (`AdminProfileModal.tsx`)**:
  - Memuat profil akun admin aktif dari `GET /api/auth/me`.
  - Memperbarui nama tampilan admin via `PATCH /api/auth/profile` (otomatis memperbarui JWT terbaru).
  - Mengubah password akun via `PATCH /api/auth/change-password`.

### 2. 📊 Dashboard Operasional & Riwayat Pesanan Real-Time (`/admin/dashboard`)
- **4 Kartu Metrik KPI & Grafik Penjualan**: Total pesanan, total menu aktif, pesanan aktif dapur, total pelanggan (`GET /api/admin/stats`), dan grafik penjualan 7/14/30 hari (`GET /api/admin/sales-chart`).
- **Manajemen Riwayat Pesanan (`GET /api/admin/orders?status=...`)**:
  - Filter status lengkap: **Semua**, **Menunggu Pembayaran**, **Baru**, **Diproses**, **Sedang Dikukus**, **Selesai**, dan **Dibatalkan**.
  - Pencarian real-time berdasarkan nomor pesanan (`ORD-...`), nama pelanggan, nomor WhatsApp, menu, atau metode pembayaran.
  - Pembaruan status pesanan + modal estimasi waktu kukus (`PATCH /api/admin/orders/:id/status`) dengan auto-refresh setiap 8 detik.

### 3. 👥 Manajemen Pelanggan & Riwayat Pesanan per Pelanggan (`/admin/users`)
- **Daftar Akun & Agregasi Belanja (`GET /api/admin/users`)**: Menampilkan ID akun, nama, nomor WhatsApp, badge peran (`customer`, `owner`, `cashier`, `manager`), status verifikasi, jumlah pesanan, total belanja valid, dan tanggal pesanan terakhir.
- **Filter Peran & Pencarian Instan**: Menyaring akun berdasarkan peran maupun kata kunci nama/kontak.
- **Drawer Riwayat Pesanan per Pelanggan (`GET /api/admin/users/:id/orders?status=...`)**: Menampilkan seluruh transaksi milik pelanggan terpilih lengkap dengan filter status dan pembaruan status langsung.

### 4. 🤖 Verifikasi Hasil AI (Human-in-the-Loop) & 🍱 Kelola Menu
- **Audit & Verifikasi AI (`/admin/ai-verification`)**: Meninjau, menyetujui (`verified`), atau menolak (`rejected`) log prediksi **AI Smart Queue Estimator** dan **Smart Puthu Recommender** (`GET /api/ai/logs`, `GET /api/ai/stats`, `PATCH /api/ai/logs/:id/verify`).
- **CRUD Katalog Menu (`/admin/kelola`)**: Tambah, sunting, hapus menu jajanan, serta unggah gambar ke Cloudinary (`/api/upload`).

### 5. 🎨 Frontend UI/UX & Aksesibilitas
- **Tema Heritage Dark Wood**: Palet kayu gelap, aksen amber dan hijau tetap konsisten di dashboard, katalog, pengguna, serta verifikasi AI.
- **Dashboard dan pesanan responsif**: Grafik penjualan menyesuaikan ukuran layar, menyediakan ringkasan yang dapat dibaca pembaca layar, dan tooltip berformat lokal Indonesia. Tabel pesanan dapat dijelajahi dengan keyboard dan filter mengumumkan status terpilih.
- **Katalog menu lebih mudah dikelola**: Pencarian, filter kategori, urutan nama/harga, validasi inline yang terhubung ke label, dan kontrol preview gambar yang dapat diakses melalui keyboard.
- **Administrasi pengguna dan AI**: Ringkasan metrik adaptif, tabel dan drawer riwayat yang lebih mudah dinavigasi, aksi review AI yang tersedia di tampilan mobile, serta dialog verifikasi dengan panduan jumlah karakter.
- **Aksesibilitas lintas halaman**: Indikator fokus keyboard yang konsisten, label dan status loading yang dapat dibaca teknologi bantu, navigasi Escape pada drawer, serta dukungan `prefers-reduced-motion`.
- **Loading dan pemulihan**: Komponen skeleton dapat digunakan kembali; keadaan kosong memberi arahan berikutnya dan kegagalan pemuatan log AI menyediakan aksi coba lagi.
- Perubahan UI tetap berada di sisi klien dan mempertahankan kontrak API, alur autentikasi, serta perilaku backend yang sudah ada.

---

## 🏗️ Arsitektur Sistem & Struktur Folder

### 1. Arsitektur Sistem Terintegrasi (Web Admin + Mobile Flutter Clean Architecture + MVVM)

```mermaid
flowchart TB
    subgraph Client["Lapisan Klien"]
        WEB["Web Admin (Next.js 16 + Auth.js v5)\n/admin/dashboard · /admin/users · /admin/ai-verification · /admin/kelola"]
        MOB["Mobile App (Flutter)\nClean Architecture (Data / Domain / Presentation) + MVVM"]
    end

    subgraph Server["Backend Railway (Express.js + TypeScript)"]
        API["REST API + RBAC JWT Middleware\n/api/auth/* · /api/admin/* · /api/orders/* · /api/menu/* · /api/ai/*"]
    end

    subgraph Data["Database & Layanan Eksternal"]
        MYSQL[("MySQL 8\nroles, users, otp_codes, menu, outlets, orders, ai_predictions_logs, push_notifications_log")]
        EXT["Gemini AI · Midtrans Snap · Fonnte WA · Cloudinary"]
    end

    WEB -->|"Authorization: Bearer JWT"| API
    MOB -->|"Authorization: Bearer JWT"| API
    API --> MYSQL
    API --> EXT
```

### 2. Struktur Folder Proyek (`PuthuLanang_Frontend_Admin`)

```text
PuthuLanang_Frontend_Admin/
├── src/
│   ├── auth.ts                             # Konfigurasi Auth.js v5 (Backend Credentials + Google OAuth)
│   ├── proxy.ts                            # Perlindungan rute /admin/** (Next.js 16)
│   ├── app/
│   │   ├── (auth)/login/                   # Halaman login admin & CredentialsLoginForm
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/         # Route handler Auth.js
│   │   │   ├── admin/session-token/        # Validasi /api/auth/me & penukaran JWT manajer
│   │   │   └── upload/                     # Upload foto menu ke Cloudinary
│   │   └── admin/
│   │       ├── layout.tsx                  # Guard sesi server + AdminShell
│   │       ├── dashboard/                  # Dashboard KPI, SalesChart & Riwayat Pesanan
│   │       ├── users/                      # Manajemen Pelanggan & UserOrdersDrawer
│   │       ├── ai-verification/            # Verifikasi log hasil AI Manajer
│   │       └── kelola/                     # CRUD Menu jajanan
│   ├── components/
│   │   ├── admin/                          # AdminShell, AdminProfileModal, AdminAiPredictorModal
│   │   └── global/                         # AdminSidebarNavbar
│   ├── lib/
│   │   ├── config.ts                       # Default BACKEND_URL → Railway Production
│   │   ├── adminApi.ts                     # Service layer Bearer JWT (Auth, Users, Orders, Menu, AI)
│   │   └── uploadApi.ts                    # Helper upload gambar
│   ├── store/useStore.ts                   # Zustand store (Toast & UI state)
│   └── types/index.ts                      # Definisi tipe OrderStatus, AdminUserSummary, AdminOrderModel
├── .env.example
├── package.json
└── README.md
```

---

## 🗄️ Struktur Database MySQL & Fitur AI

Backend Railway menggunakan 8 tabel relasional MySQL 8:
1. **Pengguna & RBAC**: `roles` (`customer`, `owner`, `cashier`, `manager`), `users` (password ter-hash `scrypt`, `fcm_token`, `is_verified`), `otp_codes`.
2. **Data Master**: `menu` (harga, stok, kategori, estimasi kukus, takaran porsi, gambar), `outlets` (koordinat GPS & kapasitas slot).
3. **Transaksi & AI**: `orders` (status `'Menunggu Pembayaran'`, `'Baru'`, `'Diproses'`, `'Sedang Dikukus'`, `'Selesai'`, `'Dibatalkan'`, metode bayar & Midtrans Snap), `ai_predictions_logs` (audit input/output Gemini AI & verifikasi Manajer), `push_notifications_log`.

---

## 📦 Daftar Package & Library (`package.json`)

| Kategori | Package / Library | Versi | Kegunaan |
| :--- | :--- | :--- | :--- |
| **Framework Web** | `next` (App Router) | `16.3.7` | Framework full-stack React dengan Server Components & Route Handlers. |
| **UI Library** | `react` & `react-dom` | `19.2.8` | Antarmuka komponen reaktif berbasis hooks. |
| **Autentikasi** | `next-auth` (Auth.js v5) | `^5.0.0-beta.30` | Sesi admin terenkripsi (Credentials Backend & Google OAuth). |
| **Bahasa & Tipe** | `typescript` | `^5` | Static type-checking ketat di seluruh proyek. |
| **State Management** | `zustand` | `^5.0.15` | State ringan untuk notifikasi toast & interaksi global. |
| **Visualisasi Data** | `recharts` | `^3.10.1` | Grafik tren penjualan harian pada dashboard admin. |
| **Styling & Ikon** | `tailwindcss` v4 & `lucide-react` | `^4` / `^1.49.0` | Design system *Heritage Dark Wood* responsif & ikon vektor. |
| **Logging & Utilitas** | `pino`, `qrcode`, `jsonwebtoken` | `^10.4.0` / `^1.5.4` / `^9.0.3` | Structured logging, QR utility, dan utilitas JWT. |
| **Kualitas Kode** | `eslint` & `eslint-config-next` | `^9` / `16.3.7` | Linting kode TypeScript & Next.js. |

---

## 🚀 Cara Instalasi & Menjalankan Aplikasi

### 1. Clone & Instal Dependensi
Pastikan **Node.js 20+** sudah terpasang.
```bash
git clone https://github.com/desbellionsr06/PuthuLanang_Frontend_Admin.git
cd PuthuLanang_Frontend_Admin
npm install
```

### 2. Konfigurasi Environment (`.env.local`)
Salin `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```
Pastikan variabel penting terisi:
- `AUTH_SECRET` (generate dengan `npx auth secret`)
- `NEXT_PUBLIC_BACKEND_URL=https://puthulanangbackend-production.up.railway.app` *(default otomatis ke Railway)*
- `ADMIN_SECRET` (kunci server untuk penukaran `/api/auth/manager-token`)
- `ADMIN_USERNAME` & `ADMIN_PASSWORD` *(untuk login manual)* atau `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_ALLOWED_EMAILS` *(untuk Google OAuth)*
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(untuk upload gambar menu)*

### 3. Menjalankan Server Development & Verifikasi Build
```bash
# Jalankan server lokal (http://localhost:3000)
npm run dev

# Cek TypeScript & Build Production
npx tsc --noEmit
npm run build
npm run start
```

### 4. Menjalankan Aplikasi Mobile (APK Rilis)
Untuk menguji sinkronisasi penuh dengan aplikasi pelanggan:
1. Unduh `app-release.apk` dari **GitHub Releases** repositori [PuthuLanang_Frontend_Mobile](https://github.com/desbellionsr06/PuthuLanang_Frontend_Mobile).
2. Instal pada perangkat Android, lakukan registrasi/login dan buat pesanan baru.
3. Pesanan dan data akun pelanggan akan langsung muncul pada halaman `/admin/dashboard` dan `/admin/users`.

---

## 📸 Screenshot Antarmuka (Web Admin & Mobile)

### 1. Tampilan Web Admin (Desktop & Responsif)
| Halaman / Fitur | Screenshot |
| :--- | :--- |
| **Login Admin (`/login`)** | ![Screenshot Login Admin](https://via.placeholder.com/1200x675.png?text=Web+Admin+-+Login) |
| **Profil & Ubah Password Admin (Bearer JWT)** | ![Screenshot Profil Admin](https://via.placeholder.com/1200x675.png?text=Web+Admin+-+Profil+%26+Ubah+Password) |
| **Dashboard Utama & Riwayat Pesanan (`/admin/dashboard`)** | ![Screenshot Dashboard](https://via.placeholder.com/1200x675.png?text=Web+Admin+-+Dashboard+%26+Orders) |
| **Manajemen Pelanggan & Riwayat per User (`/admin/users`)** | ![Screenshot Users](https://via.placeholder.com/1200x675.png?text=Web+Admin+-+Pelanggan+%26+Riwayat+User) |
| **Verifikasi AI Manajer & Kelola Menu** | ![Screenshot AI & Menu](https://via.placeholder.com/1200x675.png?text=Web+Admin+-+Verifikasi+AI+%26+Menu) |

### 2. Tampilan Aplikasi Mobile Flutter (Sinkronisasi End-to-End)
| Layar Mobile | Screenshot |
| :--- | :--- |
| **Login & Registrasi OTP WhatsApp** | ![Screenshot Mobile Auth](https://via.placeholder.com/360x760.png?text=Mobile+-+Auth+%26+OTP) |
| **Riwayat Pesanan & E-Tiket QR** | ![Screenshot Mobile Orders](https://via.placeholder.com/360x760.png?text=Mobile+-+Riwayat+Pesanan+%26+QR) |
| **Profil Pengguna & Status Sesi JWT** | ![Screenshot Mobile Profile](https://via.placeholder.com/360x760.png?text=Mobile+-+Profil+Pelanggan) |

---

## 📄 Informasi Akademik
- **Mata Kuliah**: Pemrograman Mobile (`VTS50032`)
- **Institusi**: Fakultas Vokasi, Universitas Brawijaya
- **Proyek**: Sistem *Smart Takeaway* & Manajemen Operasional **Puthu Lanang Celaket Malang (Est. 1935)**
