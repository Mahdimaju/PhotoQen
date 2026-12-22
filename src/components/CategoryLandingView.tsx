import Image from "next/image";
import Link from "next/link";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { DownloadIcon } from "@/components/Icons";
import {
  buildQuickWhatsAppUrl,
  formatMonthYearID,
  formatRupiah,
} from "@/lib/format";
import type { Category, Project, ProjectPhoto, StudioPackage } from "@/lib/types";

interface CategoryLandingViewProps {
  category: Category;
  projects: (Project & { photos: ProjectPhoto[] })[];
  packages: StudioPackage[];
  comparison:
    | (ProjectPhoto & { project_title: string })
    | undefined;
}

export function CategoryLandingView({
  category,
  projects,
  packages,
  comparison,
}: CategoryLandingViewProps) {
  const isWisuda = category === "wisuda";

  // Gather unique showcase photos across this category's journals
  const uniquePhotos: (ProjectPhoto & { projectSlug: string; projectTitle: string })[] = [];
  const seenUrls = new Set<string>();
  for (const project of projects) {
    for (const photo of project.photos) {
      if (seenUrls.has(photo.image_url)) continue;
      seenUrls.add(photo.image_url);
      uniquePhotos.push({
        ...photo,
        projectSlug: project.slug,
        projectTitle: project.title,
      });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      {/* Category Header */}
      <section className="grid gap-8 border-b border-[var(--border-subtle)] pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[var(--accent)]">
            {isWisuda
              ? "Portofolio Wisuda Banjarmasin & Banjarbaru"
              : "Dokumentasi Pernikahan Kalimantan Selatan"}
          </p>
          <h1
            className={`mt-3 text-[clamp(2.25rem,5vw,3.8rem)] leading-[1.06] text-[var(--ink)] ${
              isWisuda
                ? "font-ui font-bold tracking-tight"
                : "font-editorial font-semibold italic"
            }`}
          >
            {isWisuda
              ? "Abadikan momen kelulusan tanpa pose kaku."
              : "Cerita utuh dari ketenangan akad hingga hangatnya keluarga."}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
            {isWisuda
              ? "Dirancang untuk jadwal kampus yang padat: sesi personal bersama keluarga atau patungan sahabat seangkatan, lengkap dengan kalkulator biaya dan seleksi foto lewat HP."
              : "Kami mendokumentasikan rangkaian persiapan, ijab kabul, detail busana, hingga resepsi dengan pencahayaan natural dan konsistensi warna yang terjaga di setiap sesi."}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/pricing?category=${category}`}
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              {isWisuda
                ? "Simulasi Paket & Patungan"
                : "Cek Tanggal & Hitung Paket"}
            </Link>
            <a
              href={buildQuickWhatsAppUrl(
                isWisuda ? "Portofolio Wisuda" : "Portofolio Nikahan"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Tanya Slot via WhatsApp
            </a>
            {!isWisuda && (
              <a
                href="/api/pricelist"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[3px] border border-[var(--border-control)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <DownloadIcon className="h-4 w-4" />
                <span>Unduh Pricelist PDF</span>
              </a>
            )}
          </div>
        </div>

        <div className="viewfinder-frame relative aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--surface)] lg:col-span-5">
          <Image
            src={isWisuda ? "/images/wisuda-candid-group.jpg" : "/images/nikah-outdoor-golden.jpg"}
            alt={
              isWisuda
                ? "Wisudawan berjalan santai bersama di koridor kampus"
                : "Pasangan pengantin berjalan sore di dermaga kayu"
            }
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 480px"
            className="object-cover"
          />
        </div>
      </section>

      {/* Asymmetric Lookbook Strip */}
      <section className="py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
              Cuplikan Lookbook {isWisuda ? "Wisuda" : "Nikahan"}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Rasio asli setiap foto dijaga agar komposisi editorial tetap utuh.
            </p>
          </div>
          <Link
            href={`/lookbook?category=${category}`}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
          >
            Filter berdasarkan mood di Lookbook
          </Link>
        </div>

        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {uniquePhotos.slice(0, 6).map((photo, index) => (
            <figure
              key={photo.id}
              className="mb-5 break-inside-avoid overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)]"
            >
              <Link
                href={`/journal/${photo.projectSlug}`}
                className={`relative block w-full overflow-hidden ${
                  photo.aspect === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={photo.image_url}
                  alt={photo.caption}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </Link>
              <figcaption className="flex items-start justify-between gap-3 p-3.5 text-xs text-[var(--muted)]">
                <span>{photo.caption}</span>
                <span className="shrink-0 font-semibold text-[var(--accent)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Full-Session Client Journals */}
      <section className="border-t border-[var(--border-subtle)] py-12 lg:py-16">
        <h2 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
          Jurnal Sesi {isWisuda ? "Wisuda" : "Pernikahan"} (Contoh)
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
          Buka jurnal untuk melihat rangkaian foto lengkap dari awal sampai
          akhir sesi beserta lokasi dan catatan klien contoh.
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)]"
            >
              <Link
                href={`/journal/${project.slug}`}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-strong)]"
              >
                <Image
                  src={project.cover_image_url}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 600px"
                  className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-[var(--muted)]">
                  {project.location} / {formatMonthYearID(project.event_date)}
                </p>
                <h3 className="font-editorial mt-2 text-2xl font-semibold text-[var(--ink)]">
                  <Link
                    href={`/journal/${project.slug}`}
                    className="hover:text-[var(--accent)]"
                  >
                    {project.title}
                  </Link>
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">
                  {project.summary}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span className="text-xs text-[var(--muted)]">
                    {project.photos.length} foto dalam jurnal
                  </span>
                  <Link
                    href={`/journal/${project.slug}`}
                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
                  >
                    Buka cerita sesi
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Before-After Color Grading Highlight */}
      {comparison && comparison.raw_image_url && (
        <section className="border-t border-[var(--border-subtle)] py-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-[var(--accent)]">
                Konsistensi Color Grading
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--ink)]">
                Dari file kamera RAW ke tone akhir PhotoQen.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                Kami mempertahankan tekstur asli kebaya, toga, dan warna kulit
                agar foto tetap relevan dilihat bertahun-tahun kemudian.
              </p>
            </div>
            <div className="lg:col-span-8">
              <BeforeAfterSlider
                rawImageUrl={comparison.raw_image_url}
                finalImageUrl={comparison.image_url}
                title={comparison.project_title}
                caption={comparison.caption}
                aspect={comparison.aspect}
              />
            </div>
          </div>
        </section>
      )}

      {/* Honest 2-Tier Category Package Overview (No Forced 3-Column Template) */}
      <section className="border-t border-[var(--border-subtle)] pt-12 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
              Pilihan Paket {isWisuda ? "Wisuda" : "Nikahan"} (Contoh Harga)
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Harga dasar dapat disimulasikan dengan add-on dan jadwal pilihan
              di halaman Kalkulator.
            </p>
          </div>
          <Link
            href={`/pricing?category=${category}`}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Hitung estimasi lengkap
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col justify-between rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                    {pkg.name}
                  </h3>
                  <span className="text-xs font-medium text-[var(--muted)]">
                    {pkg.duration}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {pkg.tagline}
                </p>
                <p className="mt-5 text-2xl font-bold tabular-nums text-[var(--ink)]">
                  Mulai {formatRupiah(pkg.starting_price)}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-5 text-sm text-[var(--ink)]">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--accent)]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <Link
                  href={`/pricing?category=${category}&package=${pkg.id}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-[3px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Pilih &amp; Simulasikan Paket Ini
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
