import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JournalStoryClient } from "@/components/JournalStoryClient";
import {
  buildJournalWhatsAppUrl,
  categoryLabel,
  formatMonthYearID,
} from "@/lib/format";
import { getProjectBySlug, getProjectsWithPhotos } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Jurnal Tidak Ditemukan" };
  }
  return {
    title: `${project.title} (${categoryLabel(project.category)})`,
    description: `${project.summary} Lokasi: ${project.location}.`,
  };
}

export default async function JournalDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const [project, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    getProjectsWithPhotos(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  const waHref = buildJournalWhatsAppUrl({
    title: project.title,
    category: project.category,
    location: project.location,
  });

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 pb-28 sm:px-6 lg:px-8 lg:py-16 lg:pb-28">
      <nav aria-label="Breadcrumb jurnal" className="text-xs text-[var(--muted)]">
        <Link
          href={project.category === "wisuda" ? "/wisuda" : "/nikahan"}
          className="inline-flex min-h-[36px] items-center underline underline-offset-4 hover:text-[var(--accent)]"
        >
          Kembali ke Portofolio {categoryLabel(project.category)}
        </Link>
      </nav>

      <header className="mt-4 border-b border-[var(--border-subtle)] pb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
          <span className="font-semibold text-[var(--accent)]">
            Jurnal {categoryLabel(project.category)}
          </span>
          <span>/</span>
          <span>{formatMonthYearID(project.event_date)}</span>
          <span>/</span>
          <span>{project.location}</span>
          {project.is_demo && (
            <span className="rounded-[2px] border border-[var(--border-control)] px-2 py-0.5 text-[11px] text-[var(--ink)]">
              Contoh Sesi
            </span>
          )}
        </div>

        <h1 className="font-editorial mt-3 text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.06] font-semibold text-[var(--ink)]">
          {project.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          {project.summary}
        </p>
      </header>

      <div className="mt-10 sm:mt-14">
        <JournalStoryClient
          photos={project.photos}
          testimonial={project.client_testimonial}
          testimonialAuthor={project.testimonial_author}
          projectTitle={project.title}
        />
      </div>

      {/* Next Journal Navigation */}
      <footer className="mt-16 border-t border-[var(--border-subtle)] pt-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-[var(--muted)]">
              Ingin sesi dengan nuansa serupa?
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href={`/pricing?category=${project.category}`}
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Cek Jadwal &amp; Kalkulator Paket
              </Link>
            </div>
          </div>

          {nextProject && (
            <div className="sm:text-right">
              <p className="text-xs text-[var(--muted)]">Jurnal Berikutnya</p>
              <Link
                href={`/journal/${nextProject.slug}`}
                className="font-editorial mt-1 inline-block text-2xl font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {nextProject.title}
              </Link>
            </div>
          )}
        </div>
      </footer>

      {/* Contextual Floating WhatsApp CTA (PRD Section 4C) */}
      <aside
        aria-label="Konsultasi paket gaya jurnal ini"
        className="fixed right-4 bottom-4 left-4 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-[3px] border border-[var(--border-control)] bg-[var(--bg)] px-4 py-3 shadow-xl sm:left-auto sm:right-6 sm:bottom-6"
      >
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--ink)]">
            {project.title}
          </p>
          <p className="truncate text-xs text-[var(--muted)]">
            Pesan WA otomatis berisi referensi jurnal ini
          </p>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[3px] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] sm:text-sm"
        >
          Tanya Paket Gaya Ini
        </a>
      </aside>
    </article>
  );
}
