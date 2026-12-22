# Product Requirements Document (PRD)
## Platform Web Portofolio & Studio Hub Fotografi (Wisuda & Nikahan)

**Versi:** 1.0  
**Tanggal:** 22 Desember 2026  
**Status:** Draft Siap Pengembangan  

---

## 1. Ringkasan Eksekutif
Dokumen ini merancang sebuah aplikasi web *all-in-one* untuk usaha fotografi yang melayani dua segmen utama dengan karakteristik berbeda: **Wisuda** (proses cepat, sensitif harga, orientasi grup/personal) dan **Pernikahan** (emosional, butuh kepercayaan tinggi, *storytelling* penuh).

Web ini menggabungkan empat pendekatan utama ke dalam satu ekosistem terpadu:
1. **Split-Gate Editorial:** Pintu masuk visual yang memisahkan atmosfer Wisuda dan Nikahan sejak detik pertama.
2. **Digital Lookbook & Color Grading Showcase:** Etalase visual asimetris dengan filter *mood* dan komparasi interaktif *Before-After* (RAW vs. Final).
3. **Story-Driven Journal:** Penyajian portofolio berbasis cerita per klien (*full-session*) untuk membuktikan konsistensi hasil.
4. **Client Delivery Hub & Booking:** Portal galeri privat berkode akses untuk serah terima file klien, dilengkapi kalkulator paket dan pengecekan jadwal (*live availability*).

---

## 2. Tujuan Produk & Metrik Keberhasilan
* **Meningkatkan Konversi Klien:** Mempermudah calon klien berpindah dari melihat portofolio ke konsultasi WhatsApp dengan konteks yang jelas.
* **Efek Promosi Berantai (*Viral Loop*):** Mengubah setiap serah terima foto klien menjadi media promosi otomatis saat klien membagikan tautan galeri ke keluarga atau teman kampus.
* **Efisiensi Operasional Fotografer:** Mengurangi pertanyaan berulang soal jadwal kosong dan estimasi harga melalui kalkulator mandiri dan kalender ketersediaan.

**KPI Utama:**
* Rasio klik tombol CTA WhatsApp (*Click-Through Rate*) $\ge 8\%$.
* Waktu muat halaman utama (*Largest Contentful Paint*) $< 2.5\text{ detik}$ pada jaringan 4G seluler.
* Tingkat *traffic* rujukan (*referral*) dari tautan galeri privat klien.

---

## 3. Target Audiens & User Persona

| Persona | Karakteristik & Kebutuhan | Tujuan di Web |
| :--- | :--- | :--- |
| **Wisudawan (Mahasiswa)** | Membuka web via HP dari Instagram/TikTok; ingin cepat tahu harga paket solo/grup dan jadwal kampus. | Melihat gaya foto wisuda, simulasi harga patungan/solo, dan langsung *booking* via WA. |
| **Calon Pengantin** | Riset mendalam bersama pasangan; mencari konsistensi foto dari akad hingga resepsi serta kenyamanan fotografer. | Membaca jurnal kisah klien sebelumnya, mengecek *color grading*, cek tanggal kosong, dan unduh *pricelist*. |
| **Klien Aktif (Pasca-Sesi)** | Sudah selesai difoto; ingin memilih foto untuk di-*retouch* dan mengunduh hasil akhir. | Masuk ke Galeri Privat dengan kode akses, menandai foto favorit, dan membagikan galeri ke keluarga. |
| **Admin / Fotografer** | Pemilik usaha; butuh manajemen portofolio, unggah galeri klien, dan pembaruan jadwal yang praktis. | Mengelola konten web, membuat kode akses klien, dan memperbarui status tanggal (*booked/available*). |

---

## 4. Fitur Utama & Spesifikasi Fungsional

### A. Gerbang Depan (*Split-Gate Editorial*)
* **Layar Terbelah 50/50 (Desktop) / Bertumpuk Rapi (Mobile):**
  * **Sisi Kiri (Wisuda):** Tipografi tegas, ritme dinamis, foto *candid* dan potret solo tajam.
  * **Sisi Kanan (Nikahan):** Nuansa hangat, *whitespace* lega, foto momen sakral dan detail emosional.
* **Interaksi:** Efek *hover* memperluas panel yang dipilih dan memunculkan tombol masuk ke masing-masing halaman utama kategori.

### B. Etalase Visual (*Digital Lookbook & Color Grading*)
* **Tata Letak Asimetris (*Masonry / Editorial Grid*):** Menampilkan foto secara dinamis tanpa terpotong rasio kotak yang kaku.
* **Filter Berbasis *Mood*:** Pengguna dapat menyaring foto berdasarkan kategori (*Wisuda*, *Nikahan*) dan nuansa (*Golden Hour*, *Editorial B&W*, *Intimate Indoor*, *Outdoor Candid*).
* **Slider *Before-After* Interaktif:** Komponen geser khusus pada 2–3 foto unggulan untuk membandingkan file mentah (RAW) dengan hasil akhir (*Final Color Grading & Retouch*).

### C. Jurnal Klien (*Story-Driven Scrollytelling*)
* **Halaman Detail Cerita (`/journal/[slug]`):** Menampilkan 12–20 foto pilihan dari satu sesi/acara yang sama (persiapan, momen inti, detail).
* **Metadata & Testimoni:** Menyertakan lokasi pemotretan (misal: area kampus atau *venue* lokal), bulan sesi, dan 1 kutipan testimoni asli klien di tengah rangkaian foto.
* **CTA Kontekstual Melayang:** Tombol *"Tanya Paket Gaya Ini"* yang otomatis mengisi pesan WhatsApp dengan judul jurnal yang sedang dibuka.

### D. Kalkulator Paket, Cek Jadwal & WhatsApp Pre-filled
* **Kalender Ketersediaan (*Live Availability*):** Menampilkan tanggal yang sudah penuh (*Booked*) dan masih tersedia (*Available*).
* **Kalkulator Estimasi Biaya:**
  * Pilih Kategori (Wisuda / Nikahan).
  * Pilih Paket Dasar (menampilkan harga *Starting From*).
  * Pilih *Add-on* (tambahan jam, jumlah orang/grup, cetak album, *express edit*).
* **Integrasi WhatsApp Cerdas:** Menghasilkan tautan `wa.me` dengan format pesan otomatis berisi kategori, tanggal pilihan, estimasi paket, dan lokasi.
* **Seksi *Behind the Scenes*:** Profil singkat fotografer, 1 foto saat bertugas, dan pendekatan kerja (membantu mengarahkan pose agar klien tidak kaku).

### E. Portal Klien (*Client Delivery Hub*)
* **Akses Privat (`/client/[access-code]`):** Halaman galeri khusus klien yang dilindungi kode akses atau PIN unik.
* **Fitur Seleksi Foto (*Proofing*):** Klien dapat menekan ikon hati/favorit untuk memilih daftar foto yang ingin masuk tahap *retouch* akhir.
* **Unduh Resolusi Tinggi:** Tombol unduh per foto atau sekaligus (*ZIP download*) dengan pilihan kualitas (Web/Sosmed vs. Cetak/Full-Res).
* **Banner Promosi Halus (*Viral Loop*):** Di bagian bawah galeri privat, terdapat *branding* studio dan tombol *"Suka dengan hasilnya? Cek slot wisuda/nikahan kamu di sini"* untuk pengunjung eksternal (teman/keluarga klien).

### F. Dashboard Admin (CMS Internal)
* Manajemen Portofolio & Jurnal (CRUD proyek, unggah foto, atur urutan, tandai *mood*).
* Manajemen Galeri Klien (buat galeri baru, generate kode akses, pantau daftar foto yang dipilih klien).
* Manajemen Kalender Jadwal (tandai tanggal *booked* atau *blocked*).
* Manajemen Paket & Harga (*starting price* dan daftar *add-on*).

---

## 5. Peta Situs (*Sitemap*)

```text
/                       -> Split-Gate Landing Page (Wisuda vs Nikahan)
├── /wisuda             -> Halaman Utama Wisuda (Lookbook, Jurnal Wisuda, Paket)
├── /nikahan            -> Halaman Utama Nikahan (Lookbook, Jurnal Nikahan, Paket)
├── /lookbook           -> Galeri Keseluruhan + Filter Mood + Before-After Slider
├── /journal/[slug]     -> Halaman Detail Cerita Klien (Scrollytelling)
├── /pricing            -> Kalkulator Paket, Cek Jadwal & Unduh Pricelist PDF
├── /about              -> Profil Fotografer, Behind the Scenes & FAQ
├── /client             -> Halaman Input Kode Akses Galeri Privat
│   └── /client/[code]  -> Galeri Privat Klien (Proofing & Download)
└── /admin              -> Dashboard Admin (Terproteksi Login)
```

---

## 6. Rekomendasi Tech Stack & Arsitektur Teknis

* **Frontend & Framework:** Next.js (App Router) + TypeScript — *SSR/ISR untuk SEO lokal yang kuat dan performa cepat.*
* **Styling & Animasi:** Tailwind CSS + Framer Motion — *untuk transisi Split-Gate, Scrollytelling, dan slider Before-After yang mulus.*
* **Database & Autentikasi:** Supabase (PostgreSQL + Supabase Auth) — *untuk data proyek, jadwal, seleksi foto klien, dan login admin.*
* **Penyimpanan Media (*Object Storage*):** Cloudflare R2 atau AWS S3 — *biaya penyimpanan dan egress murah/gratis untuk file foto resolusi tinggi.*
* **Optimasi Gambar:** Next.js Image Optimization / Cloudflare Images — *konversi otomatis ke WebP/AVIF, lazy loading, dan BlurHash placeholder.*
* **Hosting & Deployment:** Vercel.

---

## 7. Skema Database (High-Level)

1. **`projects`**
   * `id` (UUID, PK), `title` (Text), `slug` (Text, Unique), `category` (Enum: `wisuda`, `nikahan`), `location` (Text), `event_date` (Date), `client_testimonial` (Text), `cover_image_url` (Text), `is_featured` (Boolean), `created_at` (Timestamp).
2. **`project_photos`**
   * `id` (UUID, PK), `project_id` (FK -> `projects.id`), `image_url` (Text), `blurhash` (Text), `mood_tags` (Array of Text), `is_before_after` (Boolean), `raw_image_url` (Text, Nullable), `sort_order` (Int).
3. **`client_galleries`**
   * `id` (UUID, PK), `client_name` (Text), `category` (Enum), `access_code` (Text, Unique), `max_selection` (Int), `expires_at` (Timestamp), `status` (Enum: `proofing`, `editing`, `delivered`).
4. **`client_photos`**
   * `id` (UUID, PK), `gallery_id` (FK -> `client_galleries.id`), `web_url` (Text), `original_url` (Text), `is_selected` (Boolean), `client_note` (Text, Nullable).
5. **`booked_dates`**
   * `id` (UUID, PK), `date` (Date, Unique), `category` (Enum), `status` (Enum: `booked`, `blocked`), `notes` (Text).
6. **`packages`**
   * `id` (UUID, PK), `category` (Enum), `name` (Text), `starting_price` (Int), `features` (JSONB), `addons` (JSONB).

---

## 8. Persyaratan Non-Fungsional
* **Performa & Mobile-First:** Desain wajib dioptimalkan untuk layar ponsel karena mayoritas pengunjung berasal dari tautan bio media sosial.
* **Keamanan Galeri Privat:** URL foto asli (*original_url*) di Cloudflare R2/S3 menggunakan *Signed URL* berbatas waktu agar tidak mudah diakses tanpa kode akses klien.
* **SEO Lokal:** Metadata dinamis pada setiap halaman dan jurnal (misalnya kata kunci *"Fotografer Wisuda Banjarmasin"*, *"Fotografer Pernikahan Kalimantan Selatan"*).

---

## 9. Roadmap Pengembangan

### Fase 1: MVP — Etalase & Konversi (Minggu 1–2)
* Implementasi *Split-Gate Landing Page*.
* Halaman *Lookbook* dengan filter *mood* dan *Before-After Slider*.
* Halaman *Client Journal* (Scrollytelling) dan profil *Behind the Scenes*.
* Integrasi tombol WhatsApp *Pre-filled* dan halaman *Pricing* statis.

### Fase 2: Interaktivitas & Operasional (Minggu 3–4)
* Dashboard Admin dasar untuk mengelola portofolio dan jurnal.
* Fitur Kalkulator Paket dinamis dan Kalender *Live Availability*.
* Optimasi gambar menyeluruh (WebP/AVIF + BlurHash) dan SEO lokal.

### Fase 3: Client Delivery Hub (Minggu 5–6)
* Sistem Galeri Privat berkode akses (`/client/[code]`).
* Fitur seleksi foto (*proofing*) dan sinkronisasi ke Dashboard Admin.
* Integrasi unduh resolusi tinggi via Cloudflare R2 *Signed URL* dan banner *viral loop*.