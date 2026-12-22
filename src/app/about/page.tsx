import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildQuickWhatsAppUrl } from "@/lib/format";
import { STUDIO_CONFIG } from "@/lib/studio-config";

export const metadata: Metadata = {
  title: "Tentang Fotografer, Behind the Scenes & FAQ",
  description:
    "Kenali cara kerja fotografer PhotoQen di Banjarmasin: arahan pose santai, standar color grading, alur serah terima galeri privat, dan jawaban pertanyaan umum.",
};

const WORKFLOW_NOTES = [
  {
    step: "01",
    title: "Briefing singkat sebelum hari H",
    body: "Kita menyepakati jam cahaya terbaik, titik temu di kampus atau venue, serta daftar foto wajib bersama keluarga agar tidak ada momen inti yang terlewat.",
  },
  {
    step: "02",
    title: "Arahan pose yang santai dan natural",
    body: "Sebagian besar klien jarang berfoto di depan kamera. Kami memberi instruksi gerakan sederhana seperti berjalan pelan, merapikan toga, atau mengobrol agar ekspresi tidak kaku.",
  },
  {
    step: "03",
    title: "Seleksi foto mandiri lewat Galeri Privat",
    body: "Setelah sesi selesai, kamu menerima kode akses ke Galeri Privat untuk menandai foto favorit yang masuk tahap retouch akhir beserta catatan spesifik per foto.",
  },
  {
    step: "04",
    title: "Color grading konsisten & unduh resolusi penuh",
    body: "Hasil akhir dikirim dalam dua pilihan kualitas: ringan untuk media sosial dan resolusi penuh siap cetak, bisa diunduh satuan atau sekaligus dalam format ZIP.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Bagaimana kalau jadwal wisuda kampus mendadak berubah?",
    a: "Perubahan jam atau tanggal resmi dari kampus dapat dijadwalkan ulang tanpa hangus selama slot baru masih tersedia di kalender studio. Kabari kami segera setelah surat edaran kampus keluar.",
  },
  {
    q: "Saya dan pasangan jarang difoto, apakah dibantu mengarahkan pose?",
    a: "Ya. Selama sesi berlangsung kami memandu posisi tubuh, arah pandang, hingga interaksi ringan agar kamu tetap nyaman dan foto terlihat natural.",
  },
  {
    q: "Berapa lama estimasi penyelesaian foto wisuda dan pernikahan?",
    a: "Untuk paket wisuda estimasi selesai 3 hingga 4 hari kerja (tersedia add-on express 24 jam). Untuk pernikahan, sneak peek 15 foto dikirim dalam 48 jam dan galeri penuh dalam 10 hingga 14 hari kerja.",
  },
  {
    q: "Bagaimana cara kerja Galeri Privat berkode akses?",
    a: "Setiap klien mendapatkan tautan dan kode akses unik (misalnya DEMO-WISUDA). Kamu bisa membuka galeri dari HP, memberi tanda hati pada foto pilihan untuk retouch, lalu membagikan tautannya ke keluarga agar mereka juga bisa mengunduh foto.",
  },
  {
    q: "Bagaimana sistem booking tanggal dan pembayaran?",
    a: "Tanggal dikunci setelah DP disepakati bersama via WhatsApp dan langsung kami tandai di kalender ketersediaan. Pelunasan dilakukan setelah sesi pemotretan selesai.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      {/* Behind the Scenes Editorial Intro */}
      <section className="grid gap-10 border-b border-[var(--border-subtle)] pb-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[var(--accent)]">
            Behind the Scenes / {STUDIO_CONFIG.city}
          </p>
          <h1 className="font-editorial mt-3 text-[clamp(2.25rem,5vw,3.6rem)] leading-[1.08] font-semibold text-[var(--ink)]">
            Tugas kami membuat kamu merasa tenang di depan kamera.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
            {STUDIO_CONFIG.name} fokus pada dua momen yang paling sering dikenang
            ulang: hari kelulusan mahasiswa dan hari pernikahan. Keduanya punya
            ritme berbeda, tetapi sama-sama butuh fotografer yang peka membaca
            suasana tanpa menyita waktu kebersamaanmu dengan keluarga.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Berbasis di {STUDIO_CONFIG.city}, kami melayani liputan di{" "}
            {STUDIO_CONFIG.coverageArea}.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Cek Jadwal &amp; Estimasi Harga
            </Link>
            <a
              href={buildQuickWhatsAppUrl("Tentang Studio")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Diskusi Konsep via WhatsApp
            </a>
          </div>
        </div>

        <figure className="lg:col-span-6">
          <div className="viewfinder-frame relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)]">
            <Image
              src="/images/bts-photographer.jpg"
              alt="Fotografer PhotoQen mengarahkan pose santai pasangan saat sesi luar ruang sore hari"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-xs text-[var(--muted)]">
            Foto contoh suasana di balik layar: arahan gestur ringan agar pose
            terlihat alami di cahaya sore.
          </figcaption>
        </figure>
      </section>

      {/* Four Real Workflow Steps (No Generic 3-Step Circle Icons) */}
      <section className="border-b border-[var(--border-subtle)] py-14 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[var(--accent)]">
            Pendekatan Kerja
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--ink)]">
            Alur kerja dari pesan pertama hingga file diterima.
          </h2>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-2">
          {WORKFLOW_NOTES.map((item) => (
            <li
              key={item.step}
              className="border-t border-[var(--border-subtle)] pt-6"
            >
              <span className="text-xs font-semibold tabular-nums text-[var(--accent)]">
                {item.step}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {item.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Specific Photography Booking FAQ */}
      <section className="pt-14 lg:pt-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Pertanyaan Umum
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--ink)]">
              Hal yang paling sering ditanyakan calon klien.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Masih punya pertanyaan khusus soal lokasi kampus, rundown akad,
              atau kebutuhan cetak? Kirim pesan langsung ke WhatsApp studio.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] lg:col-span-8">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex min-h-[44px] list-none items-center justify-between gap-4 text-base font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)]">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xl font-normal text-[var(--accent)] transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 pr-8 text-sm leading-relaxed text-[var(--muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
