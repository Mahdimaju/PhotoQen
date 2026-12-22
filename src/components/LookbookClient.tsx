"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";
import { categoryLabel } from "@/lib/format";
import { MOOD_TAGS, type Category, type MoodTag, type ProjectPhoto } from "@/lib/types";

export interface LookbookItem extends ProjectPhoto {
  project_title: string;
  project_slug: string;
  project_location: string;
  category: Category;
}

interface LookbookClientProps {
  items: LookbookItem[];
  beforeAfter: LookbookItem[];
}

export function LookbookClient({ items, beforeAfter }: LookbookClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialCat = searchParams.get("category");
  const initialMood = searchParams.get("mood");

  const [category, setCategory] = useState<"all" | Category>(
    initialCat === "wisuda" || initialCat === "nikahan" ? initialCat : "all"
  );
  const [mood, setMood] = useState<"all" | MoodTag>(
    MOOD_TAGS.includes(initialMood as MoodTag) ? (initialMood as MoodTag) : "all"
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (mood !== "all" && !item.mood_tags.includes(mood)) return false;
      return true;
    });
  }, [items, category, mood]);

  const updateFilterUrl = (nextCat: "all" | Category, nextMood: "all" | MoodTag) => {
    const params = new URLSearchParams();
    if (nextCat !== "all") params.set("category", nextCat);
    if (nextMood !== "all") params.set("mood", nextMood);
    const qs = params.toString();
    router.replace(qs ? `/lookbook?${qs}` : "/lookbook", { scroll: false });
  };

  const selectCategory = (next: "all" | Category) => {
    setCategory(next);
    setLightboxIndex(null);
    updateFilterUrl(next, mood);
  };

  const selectMood = (next: "all" | MoodTag) => {
    setMood(next);
    setLightboxIndex(null);
    updateFilterUrl(category, next);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        lastTriggerRef.current?.focus();
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activePhoto =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <p className="text-xs font-semibold text-[var(--accent)]">
          Digital Lookbook &amp; Color Grading
        </p>
        <h1 className="font-editorial mt-2 text-[clamp(2.25rem,5vw,3.6rem)] leading-[1.08] font-semibold text-[var(--ink)]">
          Arsip visual berdasarkan mood &amp; pencahayaan.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          Saring hasil sesi wisuda dan nikahan sesuai suasana cahaya yang kamu
          cari, lalu gulir ke bawah untuk menguji langsung perbandingan file RAW
          dan final color grading.
        </p>

        {/* Filter Controls */}
        <div className="mt-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter kategori" className="flex flex-wrap gap-2">
            {(
              [
                { value: "all", label: "Semua Kategori" },
                { value: "wisuda", label: "Wisuda" },
                { value: "nikahan", label: "Nikahan" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => selectCategory(opt.value)}
                aria-pressed={category === opt.value}
                className={`min-h-[44px] rounded-[2px] border px-4 text-sm font-medium transition-colors ${
                  category === opt.value
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border-[var(--border-control)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div role="group" aria-label="Filter mood pencahayaan" className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectMood("all")}
              aria-pressed={mood === "all"}
              className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-medium transition-colors ${
                mood === "all"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              Semua Mood
            </button>
            {MOOD_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => selectMood(tag)}
                aria-pressed={mood === tag}
                className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-medium transition-colors ${
                  mood === tag
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Asymmetric Editorial Masonry Grid */}
      <section aria-label="Daftar foto lookbook" className="py-10">
        <div className="mb-5 flex items-center justify-between text-xs text-[var(--muted)]">
          <span>Menampilkan {filtered.length} foto pilihan</span>
          {(category !== "all" || mood !== "all") && (
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setMood("all");
                updateFilterUrl("all", "all");
              }}
              className="min-h-[36px] font-semibold text-[var(--accent)] underline underline-offset-4"
            >
              Reset filter
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-14 text-center">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
              Belum ada foto untuk kombinasi filter ini.
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Ubah kategori atau pilih mood lain untuk melihat koleksi penuh
              lookbook PhotoQen.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setMood("all");
                updateFilterUrl("all", "all");
              }}
              className="mt-5 inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Tampilkan Semua Foto
            </button>
          </div>
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {filtered.map((photo, idx) => (
              <figure
                key={photo.id}
                className="mb-5 break-inside-avoid overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)]"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    lastTriggerRef.current = e.currentTarget;
                    setLightboxIndex(idx);
                  }}
                  aria-label={`Perbesar foto: ${photo.caption}`}
                  className={`group relative block w-full overflow-hidden text-left ${
                    photo.aspect === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"
                  }`}
                >
                  <Image
                    src={photo.image_url}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {photo.is_before_after && (
                    <span className="absolute top-3 left-3 rounded-[2px] bg-[#181615]/85 px-2.5 py-1 text-[11px] font-medium text-white">
                      Ada Komparasi RAW
                    </span>
                  )}
                </button>

                <figcaption className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                    <span className="font-semibold text-[var(--accent)]">
                      {categoryLabel(photo.category)}
                    </span>
                    <span>{photo.mood_tags.join(" / ")}</span>
                  </div>
                  <p className="text-sm text-[var(--ink)]">{photo.caption}</p>
                  <Link
                    href={`/journal/${photo.project_slug}`}
                    className="inline-flex min-h-[36px] items-center text-xs font-semibold text-[var(--muted)] underline underline-offset-4 hover:text-[var(--accent)]"
                  >
                    Lihat jurnal: {photo.project_title}
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Before-After Color Grading Section */}
      {beforeAfter.length > 0 && (
        <section
          id="before-after"
          className="border-t border-[var(--border-subtle)] pt-14 lg:pt-20"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Before-After Interactive Comparison
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
              Perbandingan RAW mentah vs. Final Color Grading
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Geser pembatas, gunakan tombol panah keyboard pada slider, atau
              klik tombol preset untuk melihat perubahan warna kulit, kontras
              bayangan, dan kehangatan tone akhir.
            </p>
          </div>

          <div className="mt-10 grid gap-12 lg:grid-cols-2">
            {beforeAfter.map((item, idx) =>
              item.raw_image_url ? (
                <div
                  key={item.id}
                  className={idx === 0 ? "lg:col-span-2" : ""}
                >
                  <BeforeAfterSlider
                    rawImageUrl={item.raw_image_url}
                    finalImageUrl={item.image_url}
                    title={`${item.project_title} (${categoryLabel(item.category)})`}
                    caption={item.caption}
                    aspect={idx === 0 ? "landscape" : item.aspect}
                    frameLabel={`Komparasi 0${idx + 1}`}
                  />
                </div>
              ) : null
            )}
          </div>
        </section>
      )}

      {/* Accessible Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activePhoto.caption}`}
          onClick={() => {
            setLightboxIndex(null);
            lastTriggerRef.current?.focus();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[2px] border border-white/15 bg-[#151312] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {activePhoto.project_title}
                </p>
                <p className="truncate text-xs text-[#C8C1B8]">
                  {categoryLabel(activePhoto.category)} /{" "}
                  {activePhoto.mood_tags.join(", ")}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  lastTriggerRef.current?.focus();
                }}
                aria-label="Tutup pratinjau foto"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-white/30 text-white hover:border-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-[300px] flex-1 items-center justify-center bg-black p-4">
              <div
                className={`relative w-full ${
                  activePhoto.aspect === "portrait"
                    ? "aspect-[3/4] max-h-[65dvh] max-w-md"
                    : "aspect-[4/3] max-h-[65dvh] max-w-3xl"
                }`}
              >
                <Image
                  src={activePhoto.image_url}
                  alt={activePhoto.caption}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 px-4 py-3">
              <p className="max-w-xl text-xs text-[#DDD6CE]">
                {activePhoto.caption}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? null
                        : (prev - 1 + filtered.length) % filtered.length
                    )
                  }
                  aria-label="Foto sebelumnya"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-white/30 hover:border-white"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev + 1) % filtered.length
                    )
                  }
                  aria-label="Foto berikutnya"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-white/30 hover:border-white"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
                <Link
                  href={`/journal/${activePhoto.project_slug}`}
                  className="inline-flex min-h-[44px] items-center rounded-[2px] bg-[#E6936B] px-3.5 text-xs font-semibold text-[#121110] hover:bg-[#F0A783]"
                >
                  Buka Jurnal
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
