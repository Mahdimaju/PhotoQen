"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
} from "./Icons";
import {
  buildCalculatorWhatsAppMessage,
  buildCalculatorWhatsAppUrl,
  formatDateID,
  formatRupiah,
} from "@/lib/format";
import type { BookedDate, Category, StudioPackage } from "@/lib/types";

interface PricingCalculatorClientProps {
  initialPackages: StudioPackage[];
  initialBookedDates: BookedDate[];
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function PricingCalculatorClient({
  initialPackages,
  initialBookedDates,
}: PricingCalculatorClientProps) {
  const searchParams = useSearchParams();
  const initialCatParam = searchParams.get("category");
  const initialPkgParam = searchParams.get("package");
  const fromGalleryRef = searchParams.get("ref") === "gallery";

  const initialCategory: Category =
    initialCatParam === "nikahan" ? "nikahan" : "wisuda";

  const [packages, setPackages] = useState<StudioPackage[]>(initialPackages);
  const [bookedDates, setBookedDates] =
    useState<BookedDate[]>(initialBookedDates);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [category, setCategory] = useState<Category>(initialCategory);
  const categoryPackages = useMemo(
    () => packages.filter((p) => p.category === category),
    [packages, category]
  );

  const [selectedPkgId, setSelectedPkgId] = useState<string>(() => {
    const matched = initialPackages.find(
      (p) => p.id === initialPkgParam && p.category === initialCategory
    );
    return (
      matched?.id ||
      initialPackages.find((p) => p.category === initialCategory)?.id ||
      ""
    );
  });

  const activePackage =
    categoryPackages.find((p) => p.id === selectedPkgId) ||
    categoryPackages[0] ||
    null;

  const [addonQty, setAddonQty] = useState<Record<string, number>>({});
  const [groupSize, setGroupSize] = useState(1);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState("");

  // Calendar starts at Dec 2026 (aligned with studio schedule seed)
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed (11 = December)

  const bookedMap = useMemo(() => {
    const map = new Map<string, BookedDate>();
    for (const entry of bookedDates) {
      map.set(entry.date, entry);
    }
    return map;
  }, [bookedDates]);

  const handleCategorySwitch = (nextCat: Category) => {
    setCategory(nextCat);
    const first = packages.find((p) => p.category === nextCat);
    setSelectedPkgId(first?.id || "");
    setAddonQty({});
    if (nextCat === "nikahan") setGroupSize(1);
  };

  const handlePackageChange = (pkgId: string) => {
    setSelectedPkgId(pkgId);
    setAddonQty({});
  };

  const refreshLiveAvailability = async () => {
    setSyncing(true);
    setSyncError(null);
    try {
      const [datesRes, pkgRes] = await Promise.all([
        fetch("/api/booked-dates", { cache: "no-store" }),
        fetch("/api/packages", { cache: "no-store" }),
      ]);
      if (!datesRes.ok || !pkgRes.ok) {
        throw new Error("Gagal memuat data jadwal terbaru dari server.");
      }
      const datesJson = (await datesRes.json()) as { dates: BookedDate[] };
      const pkgJson = (await pkgRes.json()) as { packages: StudioPackage[] };
      setBookedDates(datesJson.dates);
      setPackages(pkgJson.packages);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyegarkan jadwal."
      );
    } finally {
      setSyncing(false);
    }
  };

  const setAddonCount = (addonId: string, next: number) => {
    setAddonQty((prev) => ({
      ...prev,
      [addonId]: Math.max(0, Math.min(10, next)),
    }));
  };

  const selectedAddonsSummary = useMemo(() => {
    if (!activePackage) return { list: [] as string[], subtotal: 0 };
    const list: string[] = [];
    let subtotal = 0;
    for (const addon of activePackage.addons) {
      const qty = addonQty[addon.id] || 0;
      if (qty > 0) {
        subtotal += addon.price * qty;
        list.push(qty > 1 ? `${addon.name} (${qty} ${addon.unit})` : addon.name);
      }
    }
    return { list, subtotal };
  }, [activePackage, addonQty]);

  const totalEstimate =
    (activePackage?.starting_price || 0) + selectedAddonsSummary.subtotal;

  const perPersonEstimate =
    category === "wisuda" && groupSize > 1
      ? Math.ceil(totalEstimate / groupSize)
      : null;

  const waMessage = useMemo(
    () =>
      buildCalculatorWhatsAppMessage({
        category,
        packageName: activePackage?.name || "Belum dipilih",
        date: selectedDate,
        addons: selectedAddonsSummary.list,
        groupSize: category === "wisuda" ? groupSize : undefined,
        location,
        totalEstimate,
        notes,
      }),
    [
      category,
      activePackage,
      selectedDate,
      selectedAddonsSummary.list,
      groupSize,
      location,
      totalEstimate,
      notes,
    ]
  );

  const waUrl = useMemo(
    () =>
      buildCalculatorWhatsAppUrl({
        category,
        packageName: activePackage?.name || "Belum dipilih",
        date: selectedDate,
        addons: selectedAddonsSummary.list,
        groupSize: category === "wisuda" ? groupSize : undefined,
        location,
        totalEstimate,
        notes,
      }),
    [
      category,
      activePackage,
      selectedDate,
      selectedAddonsSummary.list,
      groupSize,
      location,
      totalEstimate,
      notes,
    ]
  );

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopiedMsg("Ringkasan pesan berhasil disalin.");
      window.setTimeout(() => setCopiedMsg(""), 3000);
    } catch {
      setCopiedMsg("Salin manual dari kotak pratinjau di atas.");
    }
  };

  // Build calendar cells
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <header className="flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--accent)]">
            Kalkulator Paket &amp; Live Availability
          </p>
          <h1 className="font-editorial mt-2 text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.08] font-semibold text-[var(--ink)]">
            Simulasi biaya &amp; cek tanggal kosong.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            Pilih kategori, paket dasar, add-on, dan tanggal yang masih tersedia.
            Ringkasan estimasi otomatis tersusun untuk langsung dikirim ke
            WhatsApp tanpa harus mengetik ulang.
          </p>
          {fromGalleryRef && (
            <p className="mt-3 inline-block rounded-[2px] border border-[var(--accent)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)]">
              Datang dari Galeri Privat klien? Kamu bisa langsung cek slot
              tersedia untuk acaramu di sini.
            </p>
          )}
        </div>

        <a
          href="/api/pricelist"
          className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-[3px] border border-[var(--border-control)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <DownloadIcon className="h-4 w-4" />
          <span>Unduh Pricelist PDF</span>
        </a>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Package & Add-on Calculator */}
        <section
          aria-label="Kalkulator estimasi biaya paket"
          className="space-y-8 lg:col-span-7"
        >
          {/* Step 1: Category */}
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              1. Pilih Kategori Sesi
            </h2>
            <div
              role="group"
              aria-label="Kategori sesi foto"
              className="mt-3 grid grid-cols-2 gap-3"
            >
              {(
                [
                  { id: "wisuda", title: "Wisuda", sub: "Solo, keluarga, atau grup" },
                  { id: "nikahan", title: "Nikahan", sub: "Intimate akad atau full-day" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleCategorySwitch(item.id)}
                  aria-pressed={category === item.id}
                  className={`flex min-h-[68px] flex-col items-start justify-center rounded-[2px] border p-4 text-left transition-colors ${
                    category === item.id
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]"
                  }`}
                >
                  <span className="text-base font-bold">{item.title}</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      category === item.id
                        ? "opacity-90"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    {item.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Base Package */}
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              2. Pilih Paket Dasar (Harga Contoh Studio)
            </h2>
            {categoryPackages.length === 0 ? (
              <p className="mt-3 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">
                Belum ada paket terdaftar untuk kategori ini. Tambahkan paket
                melalui Dashboard Admin.
              </p>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {categoryPackages.map((pkg) => {
                  const selected = activePackage?.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handlePackageChange(pkg.id)}
                      aria-pressed={selected}
                      className={`flex flex-col justify-between rounded-[2px] border p-5 text-left transition-colors ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--surface)] ring-1 ring-[var(--accent)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg)] hover:border-[var(--border-control)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-editorial text-xl font-semibold text-[var(--ink)]">
                            {pkg.name}
                          </span>
                          {selected && (
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-[var(--accent)] text-[var(--on-accent)]">
                              <CheckIcon className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {pkg.duration}
                        </p>
                        <p className="mt-3 text-xl font-bold tabular-nums text-[var(--ink)]">
                          Mulai {formatRupiah(pkg.starting_price)}
                        </p>
                        <ul className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--muted)]">
                          {pkg.features.map((feat) => (
                            <li key={feat}>- {feat}</li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Add-ons */}
          {activePackage && activePackage.addons.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                3. Tambah Kebutuhan Opsional (Add-on)
              </h2>
              <div className="mt-3 divide-y divide-[var(--border-subtle)] rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)]">
                {activePackage.addons.map((addon) => {
                  const qty = addonQty[addon.id] || 0;
                  const isSingleToggle =
                    addon.unit === "paket" || addon.unit === "sesi";
                  return (
                    <div
                      key={addon.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-[var(--ink)]">
                          {addon.name}
                        </p>
                        <p className="text-xs tabular-nums text-[var(--muted)]">
                          +{formatRupiah(addon.price)} / {addon.unit}
                        </p>
                      </div>

                      {isSingleToggle ? (
                        <button
                          type="button"
                          onClick={() =>
                            setAddonCount(addon.id, qty > 0 ? 0 : 1)
                          }
                          aria-pressed={qty > 0}
                          className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-semibold transition-colors ${
                            qty > 0
                              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                              : "border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
                          }`}
                        >
                          {qty > 0 ? "Ditambahkan" : "Tambah"}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAddonCount(addon.id, qty - 1)}
                            disabled={qty === 0}
                            aria-label={`Kurangi ${addon.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-base font-bold text-[var(--ink)]"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-sm font-semibold tabular-nums text-[var(--ink)]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAddonCount(addon.id, qty + 1)}
                            aria-label={`Tambah ${addon.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-base font-bold text-[var(--ink)] hover:border-[var(--accent)]"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wisuda Group Split Simulator */}
          {category === "wisuda" && (
            <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--ink)]">
                    Simulasi Patungan Grup Wisuda
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Bagi total estimasi dengan jumlah teman dalam satu sesi.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGroupSize((n) => Math.max(1, n - 1))}
                    disabled={groupSize <= 1}
                    aria-label="Kurangi jumlah peserta wisuda"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] font-bold text-[var(--ink)]"
                  >
                    -
                  </button>
                  <span className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums text-[var(--ink)]">
                    {groupSize} orang
                  </span>
                  <button
                    type="button"
                    onClick={() => setGroupSize((n) => Math.min(8, n + 1))}
                    disabled={groupSize >= 8}
                    aria-label="Tambah jumlah peserta wisuda"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] font-bold text-[var(--ink)] hover:border-[var(--accent)]"
                  >
                    +
                  </button>
                </div>
              </div>
              {perPersonEstimate !== null && (
                <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-sm font-semibold tabular-nums text-[var(--accent)]">
                  Estimasi patungan: {formatRupiah(perPersonEstimate)} / orang
                </p>
              )}
            </div>
          )}

          {/* Step 4: Location & Notes */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="calc-location"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Lokasi Acara / Kampus
              </label>
              <input
                id="calc-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Misal: Kampus ULM Banjarmasin"
                className="mt-2 min-h-[46px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
              />
            </div>
            <div>
              <label
                htmlFor="calc-notes"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                Catatan Tambahan (Opsional)
              </label>
              <input
                id="calc-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: akad mulai jam 08.00 WITA"
                className="mt-2 min-h-[46px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
              />
            </div>
          </div>
        </section>

        {/* Right: Live Availability Calendar & WhatsApp Summary */}
        <aside
          aria-label="Kalender ketersediaan dan ringkasan WhatsApp"
          className="space-y-6 lg:col-span-5"
        >
          {/* Live Availability Calendar */}
          <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Kalender Ketersediaan Live
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Klik tanggal tersedia untuk mengisi pesan WhatsApp.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshLiveAvailability}
                disabled={syncing}
                className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)]"
              >
                {syncing ? "Memuat..." : "Segarkan"}
              </button>
            </div>

            {syncError && (
              <p
                role="alert"
                className="mt-3 rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)] px-3 py-2 text-xs text-[var(--status-booked)]"
              >
                {syncError}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between border-y border-[var(--border-subtle)] py-2.5">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Bulan sebelumnya"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-[var(--ink)]">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Bulan berikutnya"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--muted)]">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} aria-hidden="true" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = toIsoDate(viewYear, viewMonth, day);
                const booked = bookedMap.get(iso);
                const isSelected = selectedDate === iso;

                if (booked) {
                  const isBlocked = booked.status === "blocked";
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled
                      title={`${formatDateID(iso)}: ${isBlocked ? "Libur / Ditutup" : "Sudah Booked"} (${booked.notes || booked.category})`}
                      aria-label={`${formatDateID(iso)}, ${isBlocked ? "Ditutup" : "Penuh / Booked"}`}
                      className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-[2px] border text-xs font-medium ${
                        isBlocked
                          ? "blocked-hatch border-[var(--border-subtle)] text-[var(--muted)]"
                          : "border-[var(--status-booked)] bg-[var(--status-booked-bg)] text-[var(--status-booked)]"
                      }`}
                    >
                      <span className="tabular-nums line-through">{day}</span>
                      <span className="text-[9px] font-semibold">
                        {isBlocked ? "Tutup" : "Penuh"}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() =>
                      setSelectedDate((cur) => (cur === iso ? null : iso))
                    }
                    aria-pressed={isSelected}
                    aria-label={`${formatDateID(iso)}, Tersedia`}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-[2px] border text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--on-accent)]"
                        : "border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    <span className="tabular-nums">{day}</span>
                    {isSelected && (
                      <span className="text-[9px] font-semibold">Dipilih</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Accessible Legend (Shape + Text, not Color Only) */}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)]" />
                Tersedia
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3.5 w-3.5 rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)]" />
                Penuh (Booked)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="blocked-hatch inline-block h-3.5 w-3.5 rounded-[2px] border border-[var(--border-subtle)]" />
                Ditutup
              </span>
            </div>
          </div>

          {/* Live Total & Pre-filled WhatsApp Summary */}
          <div className="rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] p-6">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--muted)]">
                Estimasi Total Paket
              </span>
              <span className="text-2xl font-bold tabular-nums text-[var(--ink)]">
                {formatRupiah(totalEstimate)}
              </span>
            </div>

            {perPersonEstimate !== null && (
              <p className="mt-1 text-right text-xs font-semibold tabular-nums text-[var(--accent)]">
                Patungan {groupSize} orang: {formatRupiah(perPersonEstimate)}/orang
              </p>
            )}

            <dl className="mt-4 space-y-2 border-y border-[var(--border-subtle)] py-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--muted)]">Paket dasar</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  {activePackage?.name || "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--muted)]">Tanggal rencana</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  {selectedDate ? formatDateID(selectedDate) : "Belum dipilih"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--muted)]">Add-on</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  {selectedAddonsSummary.list.length > 0
                    ? selectedAddonsSummary.list.join(", ")
                    : "Tidak ada"}
                </dd>
              </div>
            </dl>

            <details className="mt-4">
              <summary className="text-xs font-semibold text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
                Pratinjau isi pesan WhatsApp otomatis
              </summary>
              <pre className="mt-2 whitespace-pre-wrap rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-3 font-ui text-xs leading-relaxed text-[var(--ink)]">
                {waMessage}
              </pre>
            </details>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Kirim Estimasi ke WhatsApp
              </a>
              <button
                type="button"
                onClick={copyMessage}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[3px] border border-[var(--border-control)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Salin Teks Ringkasan
              </button>
            </div>

            <div aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs font-medium text-[var(--status-available)]">
              {copiedMsg}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
