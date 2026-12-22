"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckIcon, DownloadIcon, HeartIcon } from "./Icons";
import { categoryLabel, formatDateID } from "@/lib/format";
import { STUDIO_CONFIG } from "@/lib/studio-config";
import type { ClientGallery, ClientPhoto } from "@/lib/types";

export interface SignedClientPhoto extends ClientPhoto {
  signed_web_download: string;
  signed_original_download: string;
}

export interface ClientGalleryPayload extends ClientGallery {
  photos: SignedClientPhoto[];
}

const STATUS_LABELS: Record<
  ClientGallery["status"],
  { title: string; helper: string }
> = {
  proofing: {
    title: "Tahap Seleksi (Proofing)",
    helper:
      "Tandai foto favorit yang ingin masuk tahap retouch akhir. Perubahan tersimpan otomatis.",
  },
  editing: {
    title: "Sedang Proses Retouch",
    helper:
      "Pilihan foto sudah masuk antrean color grading dan retouch fotografer.",
  },
  delivered: {
    title: "Siap Unduh Final",
    helper:
      "Semua foto final siap diunduh per foto atau sekaligus dalam satu file ZIP.",
  },
};

export function ClientGalleryView({
  initialGallery,
}: {
  initialGallery: ClientGalleryPayload;
}) {
  const [gallery, setGallery] = useState<ClientGalleryPayload>(initialGallery);
  const [filter, setFilter] = useState<"all" | "selected">("all");
  const [quality, setQuality] = useState<"web" | "original">("web");
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of initialGallery.photos) {
      map[p.id] = p.client_note || "";
    }
    return map;
  });
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedCount = useMemo(
    () => gallery.photos.filter((p) => p.is_selected).length,
    [gallery.photos]
  );

  const visiblePhotos = useMemo(() => {
    return filter === "selected"
      ? gallery.photos.filter((p) => p.is_selected)
      : gallery.photos;
  }, [gallery.photos, filter]);

  const toggleSelect = async (photo: SignedClientPhoto) => {
    setBusyPhotoId(photo.id);
    setErrorMessage(null);
    const nextSelected = !photo.is_selected;

    try {
      const res = await fetch(
        `/api/client-galleries/${encodeURIComponent(gallery.access_code)}/selection`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photoId: photo.id,
            is_selected: nextSelected,
          }),
        }
      );
      const data = (await res.json()) as {
        error?: string;
        photo?: ClientPhoto;
      };
      if (!res.ok) {
        setErrorMessage(data.error || "Gagal memperbarui pilihan foto.");
        return;
      }

      setGallery((prev) => ({
        ...prev,
        photos: prev.photos.map((item) =>
          item.id === photo.id ? { ...item, is_selected: nextSelected } : item
        ),
      }));
      setStatusMessage(
        nextSelected
          ? `${photo.title} ditambahkan ke pilihan retouch.`
          : `${photo.title} dihapus dari pilihan retouch.`
      );
    } catch {
      setErrorMessage("Koneksi terputus saat menyimpan pilihan foto.");
    } finally {
      setBusyPhotoId(null);
    }
  };

  const saveNote = async (photo: SignedClientPhoto) => {
    setBusyPhotoId(photo.id);
    setErrorMessage(null);
    try {
      const res = await fetch(
        `/api/client-galleries/${encodeURIComponent(gallery.access_code)}/selection`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photoId: photo.id,
            client_note: noteDrafts[photo.id] || "",
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMessage(data.error || "Gagal menyimpan catatan.");
        return;
      }
      setGallery((prev) => ({
        ...prev,
        photos: prev.photos.map((item) =>
          item.id === photo.id
            ? { ...item, client_note: noteDrafts[photo.id]?.trim() || null }
            : item
        ),
      }));
      setStatusMessage(`Catatan untuk ${photo.title} tersimpan.`);
    } catch {
      setErrorMessage("Gagal menyimpan catatan ke server.");
    } finally {
      setBusyPhotoId(null);
    }
  };

  const shareGalleryLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatusMessage(
        "Tautan galeri disalin. Bagikan ke keluarga atau teman agar mereka bisa melihat dan mengunduh foto."
      );
    } catch {
      setStatusMessage("Salin alamat URL dari bilah browser untuk dibagikan.");
    }
  };

  const statusMeta = STATUS_LABELS[gallery.status];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Gallery Header */}
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-semibold text-[var(--accent)]">
            Galeri Privat {categoryLabel(gallery.category)}
          </span>
          <span className="text-[var(--muted)]">/</span>
          <span className="rounded-[2px] border border-[var(--border-control)] px-2.5 py-0.5 font-medium text-[var(--ink)]">
            {statusMeta.title}
          </span>
          {gallery.is_demo && (
            <span className="rounded-[2px] bg-[var(--surface-strong)] px-2.5 py-0.5 font-medium text-[var(--ink)]">
              Data Demo
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-editorial text-[clamp(2rem,4.5vw,3.3rem)] leading-[1.08] font-semibold text-[var(--ink)]">
              {gallery.client_name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
              {statusMeta.helper}
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Kode akses:{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {gallery.access_code}
              </strong>{" "}
              / Aktif hingga {formatDateID(gallery.expires_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-4 py-2.5">
              <p className="text-[11px] text-[var(--muted)]">Kuota Proofing</p>
              <p className="text-lg font-bold tabular-nums text-[var(--ink)]">
                {selectedCount} / {gallery.max_selection} foto dipilih
              </p>
            </div>
            <button
              type="button"
              onClick={shareGalleryLink}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-4 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Salin Tautan untuk Keluarga
            </button>
          </div>
        </div>

        {/* Filter & Quality Download Controls */}
        <div className="mt-7 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter tampilan galeri" className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-semibold transition-colors ${
                filter === "all"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              Semua Foto ({gallery.photos.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("selected")}
              aria-pressed={filter === "selected"}
              className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-semibold transition-colors ${
                filter === "selected"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              Foto Pilihan Saya ({selectedCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Pilih kualitas unduhan"
              className="inline-flex rounded-[2px] border border-[var(--border-control)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setQuality("web")}
                aria-pressed={quality === "web"}
                className={`min-h-[40px] rounded-[2px] px-3 text-xs font-semibold transition-colors ${
                  quality === "web"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--ink)]"
                }`}
              >
                Web / Sosmed
              </button>
              <button
                type="button"
                onClick={() => setQuality("original")}
                aria-pressed={quality === "original"}
                className={`min-h-[40px] rounded-[2px] px-3 text-xs font-semibold transition-colors ${
                  quality === "original"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--ink)]"
                }`}
              >
                Cetak / Full-Res
              </button>
            </div>

            <a
              href={`/api/client-galleries/${encodeURIComponent(gallery.access_code)}/zip?quality=${quality}&scope=all`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[3px] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <DownloadIcon className="h-4 w-4" />
              <span>Unduh Semua (ZIP)</span>
            </a>

            {selectedCount > 0 ? (
              <a
                href={`/api/client-galleries/${encodeURIComponent(gallery.access_code)}/zip?quality=${quality}&scope=selected`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[3px] border border-[var(--border-control)] px-3.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <DownloadIcon className="h-4 w-4" />
                <span>ZIP Pilihan ({selectedCount})</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[3px] border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[var(--muted)]"
              >
                <DownloadIcon className="h-4 w-4" />
                <span>ZIP Pilihan (0)</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Feedback Banners */}
        <div className="mt-4 space-y-2">
          {errorMessage && (
            <p
              role="alert"
              className="rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)] px-4 py-2.5 text-xs font-medium text-[var(--status-booked)]"
            >
              {errorMessage}
            </p>
          )}
          <div
            aria-live="polite"
            className="min-h-[1.25rem] text-xs font-medium text-[var(--status-available)]"
          >
            {statusMessage}
          </div>
        </div>
      </header>

      {/* Proofing Grid */}
      <section aria-label="Daftar foto klien" className="py-10">
        {visiblePhotos.length === 0 ? (
          <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-14 text-center">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              Belum ada foto yang ditandai sebagai pilihan.
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Buka tab Semua Foto lalu tekan tombol Pilih pada foto yang ingin
              masuk tahap retouch akhir.
            </p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--on-accent)]"
            >
              Tampilkan Semua Foto
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo) => {
              const downloadUrl =
                quality === "original"
                  ? photo.signed_original_download
                  : photo.signed_web_download;
              const isBusy = busyPhotoId === photo.id;

              return (
                <article
                  key={photo.id}
                  className={`flex flex-col overflow-hidden rounded-[2px] border transition-colors ${
                    photo.is_selected
                      ? "border-[var(--accent)] bg-[var(--surface)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg)]"
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[var(--surface-strong)] ${
                      photo.aspect === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"
                    }`}
                  >
                    <Image
                      src={photo.web_url}
                      alt={photo.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    {photo.is_selected && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-[2px] bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--on-accent)]">
                        <CheckIcon className="h-3 w-3" />
                        Dipilih Retouch
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-sm font-semibold text-[var(--ink)]">
                        {photo.title}
                      </h2>
                      <span className="text-[11px] text-[var(--muted)]">
                        {quality === "original" ? "Full-Res" : "Web"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleSelect(photo)}
                        aria-pressed={photo.is_selected}
                        className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[2px] border px-3 text-xs font-semibold transition-colors ${
                          photo.is_selected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                            : "border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        }`}
                      >
                        <HeartIcon
                          filled={photo.is_selected}
                          className="h-4 w-4"
                        />
                        <span>
                          {photo.is_selected ? "Terpilih" : "Pilih Retouch"}
                        </span>
                      </button>

                      <a
                        href={downloadUrl}
                        aria-label={`Unduh ${photo.title} kualitas ${quality === "original" ? "Full-Res" : "Web"}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <DownloadIcon className="h-4 w-4" />
                        <span>Unduh</span>
                      </a>
                    </div>

                    {/* Optional per-photo retouch note */}
                    <div className="mt-auto border-t border-[var(--border-subtle)] pt-3">
                      <label
                        htmlFor={`note-${photo.id}`}
                        className="block text-[11px] font-medium text-[var(--muted)]"
                      >
                        Catatan retouch (opsional)
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id={`note-${photo.id}`}
                          type="text"
                          value={noteDrafts[photo.id] || ""}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [photo.id]: e.target.value,
                            }))
                          }
                          placeholder="Misal: rapikan bagian latar"
                          className="min-h-[40px] flex-1 rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--muted)]"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => saveNote(photo)}
                          className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Subtle Viral Loop Studio Banner (PRD Section 4E) */}
      <aside
        aria-label="Promosi studio PhotoQen"
        className="mt-8 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-10"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              {STUDIO_CONFIG.name}
            </p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
              Suka dengan hasilnya? Cek slot wisuda atau nikahan kamu di sini
              untuk melihat tanggal kosong dan estimasi paket di{" "}
              {STUDIO_CONFIG.city}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/pricing?category=${gallery.category}&ref=gallery`}
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Cek Slot Wisuda / Nikahan
            </Link>
            <Link
              href="/lookbook"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              Lihat Lookbook
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
