"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import type { ProjectPhoto } from "@/lib/types";

interface JournalStoryClientProps {
  photos: ProjectPhoto[];
  testimonial: string;
  testimonialAuthor: string;
  projectTitle: string;
}

export function JournalStoryClient({
  photos,
  testimonial,
  testimonialAuthor,
  projectTitle,
}: JournalStoryClientProps) {
  const reducedMotion = useReducedMotion();

  if (photos.length === 0) {
    return (
      <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-12 text-center text-sm text-[var(--muted)]">
        Belum ada foto yang ditambahkan ke jurnal ini.
      </div>
    );
  }

  // Group frames into varied editorial sequences (single wide, diptych pairs, mid-story quote).
  const midpoint = Math.max(2, Math.floor(photos.length / 2));

  return (
    <div className="space-y-12 sm:space-y-16">
      {photos.map((photo, index) => {
        const showQuoteAfter = index === midpoint - 1 && testimonial.trim().length > 0;
        const isFirst = index === 0;
        const isPortrait = photo.aspect === "portrait";

        return (
          <div key={photo.id} className="space-y-12 sm:space-y-16">
            <motion.figure
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={
                isPortrait && !photo.is_before_after
                  ? "mx-auto max-w-2xl"
                  : "w-full"
              }
            >
              {photo.is_before_after && photo.raw_image_url ? (
                <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-6">
                  <BeforeAfterSlider
                    rawImageUrl={photo.raw_image_url}
                    finalImageUrl={photo.image_url}
                    title={`Color Grading Sesi: ${projectTitle}`}
                    caption={photo.caption}
                    aspect={photo.aspect}
                    frameLabel={`Frame ${String(index + 1).padStart(2, "0")}`}
                  />
                </div>
              ) : (
                <>
                  <div
                    className={`relative w-full overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] ${
                      isFirst ? "viewfinder-frame" : ""
                    } ${isPortrait ? "aspect-[3/4]" : "aspect-[4/3]"}`}
                  >
                    <Image
                      src={photo.image_url}
                      alt={photo.caption}
                      fill
                      priority={isFirst}
                      fetchPriority={isFirst ? "high" : undefined}
                      sizes={
                        isPortrait
                          ? "(max-width: 768px) 100vw, 680px"
                          : "(max-width: 1024px) 100vw, 1024px"
                      }
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-3 text-xs text-[var(--muted)]">
                    <span className="max-w-2xl text-sm text-[var(--ink)]">
                      {photo.caption}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      Frame {String(index + 1).padStart(2, "0")} /{" "}
                      {String(photos.length).padStart(2, "0")}
                    </span>
                  </figcaption>
                </>
              )}
            </motion.figure>

            {showQuoteAfter && (
              <blockquote className="mx-auto max-w-3xl border-y border-[var(--border-subtle)] py-10 text-center">
                <p className="text-xs font-semibold text-[var(--accent)]">
                  Catatan Klien (Data Contoh)
                </p>
                <p className="font-editorial mt-4 text-[clamp(1.5rem,3vw,2.25rem)] leading-snug italic text-[var(--ink)]">
                  &ldquo;{testimonial}&rdquo;
                </p>
                <footer className="mt-4 text-xs font-medium text-[var(--muted)]">
                  {testimonialAuthor}
                </footer>
              </blockquote>
            )}
          </div>
        );
      })}
    </div>
  );
}
