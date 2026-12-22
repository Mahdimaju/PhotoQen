import Link from "next/link";
import { STUDIO_CONFIG } from "@/lib/studio-config";
import { buildQuickWhatsAppUrl } from "@/lib/format";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <Link
              href="/"
              className="font-editorial text-3xl font-semibold tracking-tight text-[var(--ink)]"
            >
              {STUDIO_CONFIG.name}
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Studio dokumentasi wisuda dan pernikahan berbasis di{" "}
              {STUDIO_CONFIG.city}, melayani {STUDIO_CONFIG.coverageArea}. Fokus
              pada arahan pose yang santai, warna konsisten, dan serah terima
              galeri privat yang rapi.
            </p>
            <p className="mt-4 max-w-lg border-l-2 border-[var(--border-control)] pl-3 text-xs leading-relaxed text-[var(--muted)]">
              {STUDIO_CONFIG.demoNotice}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-6">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Halaman Studio
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/wisuda"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Portofolio Wisuda
                  </Link>
                </li>
                <li>
                  <Link
                    href="/nikahan"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Portofolio Nikahan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/lookbook"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Digital Lookbook &amp; Color Grading
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Kalkulator Paket &amp; Cek Jadwal
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Profil Fotografer &amp; FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Layanan Klien &amp; Kontak
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/client"
                    className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    Portal Galeri Privat Klien
                  </Link>
                </li>
                <li>
                  <a
                    href={buildQuickWhatsAppUrl("Footer Studio")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center font-medium text-[var(--accent)] hover:underline"
                  >
                    Konsultasi via WhatsApp
                  </a>
                </li>
                <li className="pt-1 text-xs text-[var(--muted)]">
                  WA: {STUDIO_CONFIG.whatsappDisplay}
                </li>
                <li className="text-xs text-[var(--muted)]">
                  Instagram: {STUDIO_CONFIG.instagramHandle}
                </li>
                <li className="pt-2">
                  <Link
                    href="/admin"
                    className="inline-flex min-h-[36px] items-center text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]"
                  >
                    Dashboard Admin Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2026 {STUDIO_CONFIG.name}. Fotografi Wisuda &amp; Pernikahan,{" "}
            {STUDIO_CONFIG.city}.
          </p>
          <p>Kode demo galeri privat: DEMO-WISUDA / DEMO-NIKAH</p>
        </div>
      </div>
    </footer>
  );
}
