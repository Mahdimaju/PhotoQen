"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { SlidersIcon } from "./Icons";

interface BeforeAfterSliderProps {
  rawImageUrl: string;
  finalImageUrl: string;
  title: string;
  caption: string;
  aspect?: "landscape" | "portrait";
  frameLabel?: string;
}

export function BeforeAfterSlider({
  rawImageUrl,
  finalImageUrl,
  title,
  caption,
  aspect = "landscape",
  frameLabel,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, Math.round(pct))));
  };

  const aspectClass =
    aspect === "portrait" ? "aspect-[3/4] max-w-md mx-auto" : "aspect-[4/3]";

  return (
    <figure className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          {frameLabel && (
            <span className="mr-2 text-xs font-medium text-[var(--accent)]">
              {frameLabel}
            </span>
          )}
          <span className="text-sm font-semibold text-[var(--ink)]">
            {title}
          </span>
        </div>
        <span className="text-xs tabular-nums text-[var(--muted)]">
          RAW {position}% / Final {100 - position}%
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className={`viewfinder-frame relative w-full select-none overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] touch-none ${aspectClass}`}
      >
        {/* Final color-graded photo (base layer) */}
        <Image
          src={finalImageUrl}
          alt={`${title} versi hasil akhir color grading`}
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          className="object-cover"
          draggable={false}
        />

        {/* RAW ungraded photo (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={rawImageUrl}
            alt={`${title} versi file mentah RAW`}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover"
            draggable={false}
          />
        </div>

        {/* High-contrast corner labels */}
        <span className="pointer-events-none absolute top-3 left-3 rounded-[2px] bg-[#181615]/85 px-2.5 py-1 text-xs font-medium text-white">
          RAW Asli
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-[2px] bg-[#181615]/85 px-2.5 py-1 text-xs font-medium text-white">
          Final Grading
        </span>

        {/* Divider line and handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#181615]/90 text-white shadow-lg">
            <SlidersIcon className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Keyboard & single-pointer controls (WCAG 2.5.7 Dragging Movements) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <label
            htmlFor={`ba-range-${title.replace(/\W+/g, "-")}`}
            className="sr-only"
          >
            Geser perbandingan RAW dan Final untuk {title}
          </label>
          <input
            id={`ba-range-${title.replace(/\W+/g, "-")}`}
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            className="h-2 w-full accent-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "Lihat RAW", value: 100 },
            { label: "50 / 50", value: 50 },
            { label: "Lihat Final", value: 0 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setPosition(preset.value)}
              aria-pressed={position === preset.value}
              className={`min-h-[44px] rounded-[2px] border px-3 text-xs font-medium transition-colors ${
                position === preset.value
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border-[var(--border-control)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <figcaption className="text-xs leading-relaxed text-[var(--muted)]">
        {caption}
      </figcaption>
    </figure>
  );
}
