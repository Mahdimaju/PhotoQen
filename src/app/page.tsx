import Image from "next/image";
import Link from "next/link";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { SplitGateHero } from "@/components/SplitGateHero";
import { CalendarIcon, LockIcon } from "@/components/Icons";
import { formatMonthYearID, categoryLabel } from "@/lib/format";
import { getLookbookData, getProjectsWithPhotos } from "@/lib/store";
import { STUDIO_CONFIG } from "@/lib/studio-config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, lookbook] = await Promise.all([
    getProjectsWithPhotos(),
    getLookbookData(),
  ]);

  const featuredWisuda = projects.find((p) => p.category === "wisuda");
  const featuredNikah = projects.find((p) => p.category === "nikahan");
  const featuredJournals = [featuredWisuda, featuredNikah].filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );
  const flagshipComparison = lookbook.beforeAfter[0];

  return (
    <>
      <SplitGateHero />

      {/* Asymmetric Editorial Manifesto + Flagship Full-Session Journals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Studio Fotografi {STUDIO_CONFIG.city}
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2rem,4vw,3.1rem)] leading-[1.1] font-semibold text-[var(--ink)]">
              Satu sesi lengkap, bukan sekadar satu foto terbaik.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
              Di {STUDIO_CONFIG.name}, kami menyusun portofolio dalam bentuk
              jurnal per sesi agar kamu bisa melihat konsistensi warna dan
              momen dari awal persiapan hingga akhir acara.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Kamu tidak perlu hafal gaya berfoto. Kami memandu arahan pose
              secara alami dan menyerahkan foto lewat galeri privat berkode
              akses.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/lookbook"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Buka Digital Lookbook
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Cara Kerja Kami
              </Link>
            </div>
          </div>

          <div className="space-y-10 lg:col-span-7">
            {featuredJournals.map((journal, idx) => (
              <article
                key={journal.id}
                className="group grid gap-5 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-12 sm:items-center"
              >
                <Link
                  href={`/journal/${journal.slug}`}
                  className="viewfinder-frame relative aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--surface)] sm:col-span-7"
                >
                  <Image
                    src={journal.cover_image_url}
                    alt={journal.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 480px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="sm:col-span-5">
                  <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                    <span className="font-semibold text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <span>{categoryLabel(journal.category)}</span>
                    <span>/</span>
                    <span>{formatMonthYearID(journal.event_date)}</span>
                  </div>
                  <h3 className="font-editorial mt-2 text-2xl leading-snug font-semibold text-[var(--ink)]">
                    <Link
                      href={`/journal/${journal.slug}`}
                      className="hover:text-[var(--accent)]"
                    >
                      {journal.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {journal.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {journal.summary}
                  </p>
                  <Link
                    href={`/journal/${journal.slug}`}
                    className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
                  >
                    Baca jurnal lengkap ({journal.photos.length} foto)
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Color Grading Before-After Proof Band */}
      {flagshipComparison && flagshipComparison.raw_image_url && (
        <section className="border-y border-[var(--border-subtle)] bg-[var(--surface)]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold text-[var(--accent)]">
                  Color Grading Showcase
                </p>
                <h2 className="font-editorial mt-2 text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.1] font-semibold text-[var(--ink)]">
                  Bandingkan file mentah RAW dengan hasil akhir.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                  Setiap foto yang kamu pilih melewati penyesuaian eksposur,
                  warna kulit natural, dan kontras editorial tanpa terlihat
                  berlebihan. Geser garis tengah atau klik tombol preset untuk
                  melihat perbedaannya.
                </p>
                <Link
                  href="/lookbook#before-after"
                  className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Bandingkan 3 Sesi Lainnya
                </Link>
              </div>

              <div className="lg:col-span-8">
                <BeforeAfterSlider
                  rawImageUrl={flagshipComparison.raw_image_url}
                  finalImageUrl={flagshipComparison.image_url}
                  title={flagshipComparison.project_title}
                  caption={flagshipComparison.caption}
                  aspect={flagshipComparison.aspect}
                  frameLabel="Komparasi 01"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Two-Action Studio Hub Strip (Booking Calculator + Client Delivery Hub) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[var(--border-control)] text-[var(--accent)]">
                <CalendarIcon className="h-5 w-5" />
              </div>
              <h2 className="font-editorial mt-4 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                Cek tanggal kosong &amp; estimasi biaya
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                Lihat jadwal studio yang masih terbuka, pilih paket wisuda atau
                nikahan, tambahkan kebutuhan cetak atau patungan grup, lalu
                kirim ringkasan langsung ke WhatsApp.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/pricing"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Buka Kalkulator &amp; Kalender
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg)] p-6 sm:p-8">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[var(--border-control)] text-[var(--accent)]">
                <LockIcon className="h-5 w-5" />
              </div>
              <h2 className="font-editorial mt-4 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                Portal Galeri Privat Klien
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                Sudah selesai difoto? Masukkan kode akses dari fotografer untuk
                memilih foto favorit tahap retouch dan mengunduh file resolusi
                web maupun cetak dalam satu arsip ZIP.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/client"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Masukkan Kode Akses
              </Link>
              <Link
                href="/client/DEMO-WISUDA"
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
              >
                Coba Demo Galeri
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
