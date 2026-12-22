"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LockIcon } from "./Icons";
import { categoryLabel, formatDateID, formatRupiah } from "@/lib/format";
import {
  MOOD_TAGS,
  type BookedDate,
  type BookedDateStatus,
  type Category,
  type ClientGallery,
  type ClientPhoto,
  type GalleryStatus,
  type MoodTag,
  type Project,
  type ProjectPhoto,
  type StudioPackage,
} from "@/lib/types";

type ProjectWithPhotos = Project & { photos: ProjectPhoto[] };
type GalleryWithPhotos = ClientGallery & { photos: ClientPhoto[] };

type AdminTab = "projects" | "galleries" | "schedule" | "packages";

const AVAILABLE_IMAGES = [
  "/images/wisuda-hero.jpg",
  "/images/wisuda-candid-group.jpg",
  "/images/wisuda-solo-bw.jpg",
  "/images/wisuda-indoor-library.jpg",
  "/images/wisuda-family.jpg",
  "/images/wisuda-detail-toga.jpg",
  "/images/ba-wisuda-final.jpg",
  "/images/nikah-hero.jpg",
  "/images/nikah-detail-rings.jpg",
  "/images/nikah-indoor-intimate.jpg",
  "/images/nikah-bw-procession.jpg",
  "/images/nikah-outdoor-golden.jpg",
  "/images/ba-nikah-final.jpg",
  "/images/ba-indoor-final.jpg",
  "/images/nikah-hands-detail.jpg",
];

export function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>("projects");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");

  const [projects, setProjects] = useState<ProjectWithPhotos[]>([]);
  const [galleries, setGalleries] = useState<GalleryWithPhotos[]>([]);
  const [bookedDates, setBookedDates] = useState<BookedDate[]>([]);
  const [packages, setPackages] = useState<StudioPackage[]>([]);

  // New project form
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState<Category>("wisuda");
  const [projLocation, setProjLocation] = useState("");
  const [projDate, setProjDate] = useState("2026-12-22");
  const [projSummary, setProjSummary] = useState("");
  const [projCover, setProjCover] = useState(AVAILABLE_IMAGES[0]);
  const [projMood, setProjMood] = useState<MoodTag>("Golden Hour");
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const [newPhotoUrl, setNewPhotoUrl] = useState(AVAILABLE_IMAGES[1]);
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [newPhotoAspect, setNewPhotoAspect] = useState<"portrait" | "landscape">("landscape");
  const [newPhotoMood, setNewPhotoMood] = useState<MoodTag>("Outdoor Candid");

  // New client gallery form
  const [galClientName, setGalClientName] = useState("");
  const [galCategory, setGalCategory] = useState<Category>("wisuda");
  const [galCode, setGalCode] = useState("");
  const [galMaxSelection, setGalMaxSelection] = useState(10);

  // New schedule form
  const [schedDate, setSchedDate] = useState("2027-01-30");
  const [schedCategory, setSchedCategory] = useState<Category>("wisuda");
  const [schedStatus, setSchedStatus] = useState<BookedDateStatus>("booked");
  const [schedNotes, setSchedNotes] = useState("");

  // Package edit drafts
  const [pkgDrafts, setPkgDrafts] = useState<
    Record<string, { starting_price: string; duration: string; featuresText: string }>
  >({});

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(""), 4000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [pRes, gRes, dRes, kRes] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch("/api/client-galleries", { cache: "no-store" }),
        fetch("/api/booked-dates", { cache: "no-store" }),
        fetch("/api/packages", { cache: "no-store" }),
      ]);
      if (gRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!pRes.ok || !gRes.ok || !dRes.ok || !kRes.ok) {
        throw new Error("Sebagian data studio gagal dimuat.");
      }
      const pJson = (await pRes.json()) as { projects: ProjectWithPhotos[] };
      const gJson = (await gRes.json()) as { galleries: GalleryWithPhotos[] };
      const dJson = (await dRes.json()) as { dates: BookedDate[] };
      const kJson = (await kRes.json()) as { packages: StudioPackage[] };

      setProjects(pJson.projects);
      setGalleries(gJson.galleries);
      setBookedDates(dJson.dates);
      setPackages(kJson.packages);

      const drafts: Record<
        string,
        { starting_price: string; duration: string; featuresText: string }
      > = {};
      for (const pkg of kJson.packages) {
        drafts[pkg.id] = {
          starting_price: String(pkg.starting_price),
          duration: pkg.duration,
          featuresText: pkg.features.join("\n"),
        };
      }
      setPkgDrafts(drafts);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Gagal memuat data dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAll();
    }
  }, [authenticated, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError("Masukkan PIN admin terlebih dahulu.");
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "PIN admin salah.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setAuthError("Gagal menghubungi server autentikasi.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        category: projCategory,
        location: projLocation,
        event_date: projDate,
        summary: projSummary,
        cover_image_url: projCover,
        mood_tags: [projMood],
        is_featured: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setLoadError(data.error || "Gagal menambah proyek.");
      return;
    }
    setProjTitle("");
    setProjLocation("");
    setProjSummary("");
    flash("Proyek jurnal baru ditambahkan.");
    await loadAll();
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      flash("Proyek dihapus dari portofolio.");
      await loadAll();
    }
  };

  const handleAddPhotoToProject = async (projectId: string) => {
    if (!newPhotoCaption.trim()) {
      setLoadError("Isi keterangan singkat foto sebelum menambahkan.");
      return;
    }
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        add_photo: {
          image_url: newPhotoUrl,
          caption: newPhotoCaption,
          aspect: newPhotoAspect,
          mood_tags: [newPhotoMood],
        },
      }),
    });
    if (res.ok) {
      setNewPhotoCaption("");
      flash("Foto baru ditambahkan ke jurnal.");
      await loadAll();
    }
  };

  const handleReorderPhoto = async (
    projectId: string,
    photoId: string,
    direction: "up" | "down"
  ) => {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder_photo: { photo_id: photoId, direction } }),
    });
    if (res.ok) {
      await loadAll();
    }
  };

  const handleRemovePhoto = async (projectId: string, photoId: string) => {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remove_photo_id: photoId }),
    });
    if (res.ok) {
      flash("Foto dihapus dari jurnal.");
      await loadAll();
    }
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadError(null);
    const res = await fetch("/api/client-galleries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_name: galClientName,
        category: galCategory,
        access_code: galCode || undefined,
        max_selection: galMaxSelection,
      }),
    });
    const data = (await res.json()) as {
      error?: string;
      gallery?: GalleryWithPhotos;
    };
    if (!res.ok) {
      setLoadError(data.error || "Gagal membuat galeri klien.");
      return;
    }
    setGalClientName("");
    setGalCode("");
    flash(
      `Galeri klien dibuat dengan kode akses ${data.gallery?.access_code || ""}.`
    );
    await loadAll();
  };

  const handleUpdateGalleryStatus = async (
    code: string,
    status: GalleryStatus
  ) => {
    const res = await fetch(`/api/client-galleries/${encodeURIComponent(code)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flash(`Status galeri ${code} diubah menjadi ${status}.`);
      await loadAll();
    }
  };

  const handleDeleteGallery = async (code: string) => {
    const res = await fetch(`/api/client-galleries/${encodeURIComponent(code)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      flash(`Galeri ${code} dihapus.`);
      await loadAll();
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/booked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: schedDate,
        category: schedCategory,
        status: schedStatus,
        notes: schedNotes,
      }),
    });
    if (res.ok) {
      setSchedNotes("");
      flash(`Tanggal ${formatDateID(schedDate)} diperbarui di kalender live.`);
      await loadAll();
    }
  };

  const handleDeleteSchedule = async (date: string) => {
    const res = await fetch(
      `/api/booked-dates?date=${encodeURIComponent(date)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      flash(`Tanggal ${formatDateID(date)} kembali tersedia.`);
      await loadAll();
    }
  };

  const handleSavePackage = async (pkgId: string) => {
    const draft = pkgDrafts[pkgId];
    if (!draft) return;
    const res = await fetch("/api/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: pkgId,
        starting_price: Number(draft.starting_price) || 0,
        duration: draft.duration,
        features: draft.featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      flash("Paket & harga diperbarui. Kalkulator dan PDF pricelist langsung sinkron.");
      await loadAll();
    }
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-[var(--accent)]">
            <LockIcon className="h-5 w-5" />
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-semibold text-[var(--ink)]">
            Login Admin Studio
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Kelola portofolio jurnal, galeri privat klien, kalender jadwal, dan
            daftar harga paket PhotoQen.
          </p>

          <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[var(--ink)]"
              >
                PIN / Kata Sandi Admin
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError(null);
                }}
                aria-invalid={Boolean(authError)}
                aria-describedby={authError ? "admin-auth-error" : "admin-auth-hint"}
                placeholder="Masukkan PIN admin"
                className="mt-2 min-h-[46px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
              />
              <p id="admin-auth-hint" className="mt-1.5 text-xs text-[var(--muted)]">
                Mode demo lokal memakai PIN default{" "}
                <code className="rounded bg-[var(--surface-strong)] px-1.5 py-0.5 text-[var(--ink)]">
                  photoqen-admin
                </code>{" "}
                (dapat diubah lewat env <code>ADMIN_PASSWORD</code>).
              </p>
              {authError && (
                <p
                  id="admin-auth-error"
                  role="alert"
                  className="mt-2 rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)] px-3 py-2 text-xs font-medium text-[var(--status-booked)]"
                >
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-[3px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              {authBusy ? "Memverifikasi..." : "Masuk Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--accent)]">
            CMS Internal PhotoQen
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            Panel Operasional Studio
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Perubahan di sini langsung memengaruhi halaman publik, kalkulator,
            dan galeri klien.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="min-h-[44px] rounded-[2px] border border-[var(--border-control)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            {loading ? "Menyegarkan..." : "Segarkan Data"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] rounded-[2px] border border-[var(--border-control)] px-4 text-xs font-semibold text-[var(--status-booked)] hover:border-[var(--status-booked)]"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Accessible Operational Tab Bar */}
      <div
        role="tablist"
        aria-label="Bagian manajemen studio"
        className="mt-6 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4"
      >
        {(
          [
            { id: "projects", label: `Portofolio & Jurnal (${projects.length})` },
            { id: "galleries", label: `Galeri Klien (${galleries.length})` },
            { id: "schedule", label: `Kalender Jadwal (${bookedDates.length})` },
            { id: "packages", label: `Paket & Harga (${packages.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-semibold transition-colors sm:text-sm ${
              tab === item.id
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                : "border-[var(--border-control)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Live status & errors */}
      <div className="mt-4 space-y-2">
        {loadError && (
          <p
            role="alert"
            className="rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)] px-4 py-2.5 text-xs font-medium text-[var(--status-booked)]"
          >
            {loadError}
          </p>
        )}
        <div
          aria-live="polite"
          className="min-h-[1.25rem] text-xs font-medium text-[var(--status-available)]"
        >
          {feedback}
        </div>
      </div>

      {/* TAB 1: PROJECTS & JOURNALS */}
      {tab === "projects" && (
        <section
          role="tabpanel"
          id="panel-projects"
          aria-labelledby="tab-projects"
          className="mt-4 grid gap-8 lg:grid-cols-12"
        >
          <form
            onSubmit={handleCreateProject}
            className="space-y-4 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Tambah Proyek Jurnal Baru
            </h2>

            <div>
              <label htmlFor="p-title" className="block text-xs font-semibold text-[var(--ink)]">
                Judul Jurnal
              </label>
              <input
                id="p-title"
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Misal: Wisuda Fakultas Kedokteran ULM"
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-cat" className="block text-xs font-semibold text-[var(--ink)]">
                  Kategori
                </label>
                <select
                  id="p-cat"
                  value={projCategory}
                  onChange={(e) => setProjCategory(e.target.value as Category)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="wisuda">Wisuda</option>
                  <option value="nikahan">Nikahan</option>
                </select>
              </div>
              <div>
                <label htmlFor="p-date" className="block text-xs font-semibold text-[var(--ink)]">
                  Tanggal Sesi
                </label>
                <input
                  id="p-date"
                  type="date"
                  required
                  value={projDate}
                  onChange={(e) => setProjDate(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="p-loc" className="block text-xs font-semibold text-[var(--ink)]">
                Lokasi Pemotretan
              </label>
              <input
                id="p-loc"
                required
                value={projLocation}
                onChange={(e) => setProjLocation(e.target.value)}
                placeholder="Misal: Banjarmasin"
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-cover" className="block text-xs font-semibold text-[var(--ink)]">
                  Foto Sampul
                </label>
                <select
                  id="p-cover"
                  value={projCover}
                  onChange={(e) => setProjCover(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-2 text-xs text-[var(--ink)]"
                >
                  {AVAILABLE_IMAGES.map((img) => (
                    <option key={img} value={img}>
                      {img.replace("/images/", "")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-mood" className="block text-xs font-semibold text-[var(--ink)]">
                  Tag Mood Awal
                </label>
                <select
                  id="p-mood"
                  value={projMood}
                  onChange={(e) => setProjMood(e.target.value as MoodTag)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-2 text-xs text-[var(--ink)]"
                >
                  {MOOD_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="p-sum" className="block text-xs font-semibold text-[var(--ink)]">
                Ringkasan Cerita Sesi
              </label>
              <textarea
                id="p-sum"
                rows={3}
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                placeholder="Ringkasan alur sesi dari persiapan hingga momen penutup."
                className="mt-1.5 w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-[3px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Simpan Proyek Jurnal
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Daftar Proyek Aktif
            </h2>
            {projects.length === 0 ? (
              <p className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
                Belum ada proyek tersimpan. Tambahkan proyek pertama di formulir
                samping.
              </p>
            ) : (
              projects.map((proj) => {
                const isOpen = expandedProjectId === proj.id;
                return (
                  <div
                    key={proj.id}
                    className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[var(--accent)]">
                          {categoryLabel(proj.category)} / {formatDateID(proj.event_date)}
                        </p>
                        <h3 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-[var(--muted)]">
                          {proj.location} ({proj.photos.length} foto)
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/journal/${proj.slug}`}
                          className="inline-flex min-h-[40px] items-center rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                        >
                          Buka
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProjectId(isOpen ? null : proj.id)
                          }
                          aria-expanded={isOpen}
                          className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                        >
                          {isOpen ? "Tutup Foto" : "Atur Foto"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="min-h-[40px] rounded-[2px] border border-[var(--status-booked)] px-3 text-xs font-semibold text-[var(--status-booked)]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="mt-4 space-y-4 border-t border-[var(--border-subtle)] pt-4">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`add-img-${proj.id}`}
                              className="block text-[11px] font-semibold text-[var(--muted)]"
                            >
                              Pilih file foto
                            </label>
                            <select
                              id={`add-img-${proj.id}`}
                              value={newPhotoUrl}
                              onChange={(e) => setNewPhotoUrl(e.target.value)}
                              className="mt-1 min-h-[40px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-xs text-[var(--ink)]"
                            >
                              {AVAILABLE_IMAGES.map((img) => (
                                <option key={img} value={img}>
                                  {img.replace("/images/", "")}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`add-mood-${proj.id}`}
                              className="block text-[11px] font-semibold text-[var(--muted)]"
                            >
                              Mood &amp; Rasio
                            </label>
                            <div className="mt-1 flex gap-2">
                              <select
                                id={`add-mood-${proj.id}`}
                                value={newPhotoMood}
                                onChange={(e) =>
                                  setNewPhotoMood(e.target.value as MoodTag)
                                }
                                className="min-h-[40px] flex-1 rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-xs text-[var(--ink)]"
                              >
                                {MOOD_TAGS.map((tag) => (
                                  <option key={tag} value={tag}>
                                    {tag}
                                  </option>
                                ))}
                              </select>
                              <select
                                aria-label="Rasio foto"
                                value={newPhotoAspect}
                                onChange={(e) =>
                                  setNewPhotoAspect(
                                    e.target.value as "portrait" | "landscape"
                                  )
                                }
                                className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-2 text-xs text-[var(--ink)]"
                              >
                                <option value="landscape">4:3</option>
                                <option value="portrait">3:4</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            aria-label="Keterangan foto baru"
                            value={newPhotoCaption}
                            onChange={(e) => setNewPhotoCaption(e.target.value)}
                            placeholder="Keterangan singkat foto untuk jurnal"
                            className="min-h-[40px] flex-1 rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddPhotoToProject(proj.id)}
                            className="min-h-[40px] rounded-[2px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)]"
                          >
                            Tambah Foto
                          </button>
                        </div>

                        <ol className="divide-y divide-[var(--border-subtle)] rounded-[2px] border border-[var(--border-subtle)]">
                          {proj.photos.map((ph, idx) => (
                            <li
                              key={ph.id}
                              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                            >
                              <span className="min-w-0 flex-1 truncate text-[var(--ink)]">
                                <strong>{idx + 1}.</strong> {ph.caption} (
                                {ph.mood_tags.join(", ")})
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() =>
                                    handleReorderPhoto(proj.id, ph.id, "up")
                                  }
                                  aria-label={`Geser foto ${idx + 1} ke atas`}
                                  className="min-h-[36px] rounded-[2px] border border-[var(--border-control)] px-2 text-xs text-[var(--ink)]"
                                >
                                  Naik
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === proj.photos.length - 1}
                                  onClick={() =>
                                    handleReorderPhoto(proj.id, ph.id, "down")
                                  }
                                  aria-label={`Geser foto ${idx + 1} ke bawah`}
                                  className="min-h-[36px] rounded-[2px] border border-[var(--border-control)] px-2 text-xs text-[var(--ink)]"
                                >
                                  Turun
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemovePhoto(proj.id, ph.id)
                                  }
                                  className="min-h-[36px] rounded-[2px] border border-[var(--status-booked)] px-2 text-xs text-[var(--status-booked)]"
                                >
                                  Hapus
                                </button>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* TAB 2: CLIENT GALLERIES */}
      {tab === "galleries" && (
        <section
          role="tabpanel"
          id="panel-galleries"
          aria-labelledby="tab-galleries"
          className="mt-4 grid gap-8 lg:grid-cols-12"
        >
          <form
            onSubmit={handleCreateGallery}
            className="space-y-4 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Buat Galeri Privat Klien
            </h2>
            <div>
              <label htmlFor="g-name" className="block text-xs font-semibold text-[var(--ink)]">
                Nama Klien / Sesi
              </label>
              <input
                id="g-name"
                required
                value={galClientName}
                onChange={(e) => setGalClientName(e.target.value)}
                placeholder="Misal: Wisuda Fakultas Ekonomi Sesi Sore"
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="g-cat" className="block text-xs font-semibold text-[var(--ink)]">
                  Kategori
                </label>
                <select
                  id="g-cat"
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value as Category)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="wisuda">Wisuda</option>
                  <option value="nikahan">Nikahan</option>
                </select>
              </div>
              <div>
                <label htmlFor="g-max" className="block text-xs font-semibold text-[var(--ink)]">
                  Batas Pilihan Retouch
                </label>
                <input
                  id="g-max"
                  type="number"
                  min={1}
                  max={200}
                  value={galMaxSelection}
                  onChange={(e) => setGalMaxSelection(Number(e.target.value))}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="g-code" className="block text-xs font-semibold text-[var(--ink)]">
                Kode Akses Khusus (Kosongkan untuk Generate Otomatis)
              </label>
              <input
                id="g-code"
                value={galCode}
                onChange={(e) => setGalCode(e.target.value)}
                placeholder="Opsional, misal: WSD-ULM26"
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm uppercase text-[var(--ink)] placeholder:normal-case"
              />
            </div>

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-[3px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Buat &amp; Generate Kode Akses
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Pantau Seleksi Proofing Klien
            </h2>
            {galleries.map((gal) => {
              const chosen = gal.photos.filter((p) => p.is_selected);
              return (
                <div
                  key={gal.id}
                  className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[var(--accent)]">
                        Kode: {gal.access_code} / {categoryLabel(gal.category)}
                      </p>
                      <h3 className="font-editorial text-xl font-semibold text-[var(--ink)]">
                        {gal.client_name}
                      </h3>
                      <p className="mt-1 text-xs tabular-nums text-[var(--muted)]">
                        Dipilih klien: {chosen.length} / {gal.max_selection} foto
                        (Total {gal.photos.length} file)
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Ubah status galeri ${gal.access_code}`}
                        value={gal.status}
                        onChange={(e) =>
                          handleUpdateGalleryStatus(
                            gal.access_code,
                            e.target.value as GalleryStatus
                          )
                        }
                        className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)]"
                      >
                        <option value="proofing">Tahap Proofing</option>
                        <option value="editing">Tahap Editing</option>
                        <option value="delivered">Siap Unduh</option>
                      </select>

                      <Link
                        href={`/client/${gal.access_code}`}
                        className="inline-flex min-h-[40px] items-center rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                      >
                        Buka Galeri
                      </Link>
                      {!gal.is_demo && (
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(gal.access_code)}
                          className="min-h-[40px] rounded-[2px] border border-[var(--status-booked)] px-3 text-xs font-semibold text-[var(--status-booked)]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>

                  {chosen.length > 0 && (
                    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                      <p className="text-xs font-semibold text-[var(--ink)]">
                        Daftar Foto Pilihan Klien:
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-[var(--muted)]">
                        {chosen.map((c) => (
                          <li key={c.id}>
                            - <strong className="text-[var(--ink)]">{c.title}</strong>
                            {c.client_note ? ` (Catatan: ${c.client_note})` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: SCHEDULE / LIVE AVAILABILITY */}
      {tab === "schedule" && (
        <section
          role="tabpanel"
          id="panel-schedule"
          aria-labelledby="tab-schedule"
          className="mt-4 grid gap-8 lg:grid-cols-12"
        >
          <form
            onSubmit={handleSaveSchedule}
            className="space-y-4 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Tandai Tanggal Booked atau Blocked
            </h2>

            <div>
              <label htmlFor="s-date" className="block text-xs font-semibold text-[var(--ink)]">
                Tanggal
              </label>
              <input
                id="s-date"
                type="date"
                required
                value={schedDate}
                onChange={(e) => setSchedDate(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="s-cat" className="block text-xs font-semibold text-[var(--ink)]">
                  Kategori
                </label>
                <select
                  id="s-cat"
                  value={schedCategory}
                  onChange={(e) => setSchedCategory(e.target.value as Category)}
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="wisuda">Wisuda</option>
                  <option value="nikahan">Nikahan</option>
                </select>
              </div>
              <div>
                <label htmlFor="s-status" className="block text-xs font-semibold text-[var(--ink)]">
                  Status Slot
                </label>
                <select
                  id="s-status"
                  value={schedStatus}
                  onChange={(e) =>
                    setSchedStatus(e.target.value as BookedDateStatus)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="booked">Booked (Sudah Dipesan)</option>
                  <option value="blocked">Blocked (Libur / Tutup)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="s-notes" className="block text-xs font-semibold text-[var(--ink)]">
                Catatan Internal
              </label>
              <input
                id="s-notes"
                value={schedNotes}
                onChange={(e) => setSchedNotes(e.target.value)}
                placeholder="Misal: Akad pagi di Banjarmasin"
                className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-[3px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
            >
              Simpan ke Kalender Live
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Tanggal Terkunci di Kalender Publik
            </h2>
            {bookedDates.length === 0 ? (
              <p className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
                Semua tanggal saat ini berstatus tersedia.
              </p>
            ) : (
              bookedDates.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg)] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {formatDateID(item.date)}{" "}
                      <span className="ml-1.5 rounded-[2px] border border-[var(--border-control)] px-2 py-0.5 text-[11px] uppercase">
                        {item.status}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {categoryLabel(item.category)}
                      {item.notes ? ` / ${item.notes}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSchedule(item.date)}
                    className="min-h-[40px] rounded-[2px] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--status-available)] hover:text-[var(--status-available)]"
                  >
                    Buka Slot Kembali
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 4: PACKAGES & PRICING */}
      {tab === "packages" && (
        <section
          role="tabpanel"
          id="panel-packages"
          aria-labelledby="tab-packages"
          className="mt-4 grid gap-6 md:grid-cols-2"
        >
          {packages.map((pkg) => {
            const draft = pkgDrafts[pkg.id] || {
              starting_price: String(pkg.starting_price),
              duration: pkg.duration,
              featuresText: pkg.features.join("\n"),
            };

            return (
              <div
                key={pkg.id}
                className="space-y-4 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                    {pkg.name}
                  </h2>
                  <span className="text-xs font-semibold text-[var(--accent)]">
                    {categoryLabel(pkg.category)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`price-${pkg.id}`}
                      className="block text-xs font-semibold text-[var(--ink)]"
                    >
                      Harga Mulai (Rp)
                    </label>
                    <input
                      id={`price-${pkg.id}`}
                      type="number"
                      min={0}
                      step={50000}
                      value={draft.starting_price}
                      onChange={(e) =>
                        setPkgDrafts((prev) => ({
                          ...prev,
                          [pkg.id]: { ...draft, starting_price: e.target.value },
                        }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm tabular-nums text-[var(--ink)]"
                    />
                    <p className="mt-1 text-[11px] text-[var(--muted)]">
                      Saat ini: {formatRupiah(Number(draft.starting_price) || 0)}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor={`dur-${pkg.id}`}
                      className="block text-xs font-semibold text-[var(--ink)]"
                    >
                      Durasi Liputan
                    </label>
                    <input
                      id={`dur-${pkg.id}`}
                      type="text"
                      value={draft.duration}
                      onChange={(e) =>
                        setPkgDrafts((prev) => ({
                          ...prev,
                          [pkg.id]: { ...draft, duration: e.target.value },
                        }))
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`feat-${pkg.id}`}
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Daftar Fitur (1 baris per poin)
                  </label>
                  <textarea
                    id={`feat-${pkg.id}`}
                    rows={4}
                    value={draft.featuresText}
                    onChange={(e) =>
                      setPkgDrafts((prev) => ({
                        ...prev,
                        [pkg.id]: { ...draft, featuresText: e.target.value },
                      }))
                    }
                    className="mt-1.5 w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--ink)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleSavePackage(pkg.id)}
                  className="min-h-[44px] w-full rounded-[3px] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)]"
                >
                  Simpan Perubahan Paket
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
