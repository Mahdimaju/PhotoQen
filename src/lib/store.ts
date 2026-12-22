import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createSeedData } from "@/data/seed";
import type {
  BookedDate,
  BookedDateStatus,
  Category,
  ClientGallery,
  ClientPhoto,
  GalleryStatus,
  MoodTag,
  Project,
  ProjectPhoto,
  StoreData,
  StudioPackage,
} from "@/lib/types";
import { slugify } from "@/lib/format";

// shortcut: local JSON store for zero-config dev; swap to Supabase queries via supabase/schema.sql in production.
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

let writeQueue = Promise.resolve();

async function ensureStoreFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch {
    const seed = createSeedData();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readStore(): Promise<StoreData> {
  await writeQueue;
  return ensureStoreFile();
}

async function mutateStore<T>(fn: (data: StoreData) => T): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const data = await ensureStoreFile();
    result = fn(data);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${STORE_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmp, STORE_FILE);
  });
  await writeQueue;
  return result;
}

export async function getProjectsWithPhotos(category?: Category) {
  const store = await readStore();
  const projects = category
    ? store.projects.filter((p) => p.category === category)
    : store.projects;

  return projects
    .slice()
    .sort((a, b) => b.event_date.localeCompare(a.event_date))
    .map((project) => ({
      ...project,
      photos: store.project_photos
        .filter((ph) => ph.project_id === project.id)
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
}

export async function getProjectBySlug(slug: string) {
  const store = await readStore();
  const project = store.projects.find((p) => p.slug === slug);
  if (!project) return null;
  const photos = store.project_photos
    .filter((ph) => ph.project_id === project.id)
    .sort((a, b) => a.sort_order - b.sort_order);
  return { ...project, photos };
}

export async function getLookbookData() {
  const store = await readStore();
  const projectMap = new Map(store.projects.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const items = store.project_photos
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((photo) => {
      const project = projectMap.get(photo.project_id);
      if (!project) return null;
      return {
        ...photo,
        project_title: project.title,
        project_slug: project.slug,
        project_location: project.location,
        category: project.category,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter((item) => {
      // Deduplicate repeated journal frames in the main lookbook gallery while keeping all unique shots.
      const key = `${item.category}:${item.image_url}`;
      if (seen.has(key) && !item.is_before_after) return false;
      seen.add(key);
      return true;
    });

  const beforeAfter = items.filter((item) => item.is_before_after && item.raw_image_url);
  return { items, beforeAfter };
}

export async function createProject(input: {
  title: string;
  category: Category;
  location: string;
  event_date: string;
  summary: string;
  client_testimonial: string;
  testimonial_author: string;
  cover_image_url: string;
  is_featured: boolean;
  mood_tags: MoodTag[];
}) {
  return mutateStore((store) => {
    const id = `proj-${crypto.randomBytes(4).toString("hex")}`;
    const baseSlug = slugify(input.title) || id;
    let slug = baseSlug;
    let suffix = 2;
    while (store.projects.some((p) => p.slug === slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const project: Project = {
      id,
      title: input.title.trim(),
      slug,
      category: input.category,
      location: input.location.trim(),
      event_date: input.event_date,
      summary: input.summary.trim(),
      client_testimonial: input.client_testimonial.trim(),
      testimonial_author: input.testimonial_author.trim() || "Catatan Klien",
      cover_image_url: input.cover_image_url.trim() || "/images/wisuda-hero.jpg",
      is_featured: input.is_featured,
      is_demo: false,
      created_at: new Date().toISOString(),
    };
    store.projects.unshift(project);

    const coverPhoto: ProjectPhoto = {
      id: `ph-${crypto.randomBytes(4).toString("hex")}`,
      project_id: id,
      image_url: project.cover_image_url,
      blurhash: "",
      caption: project.summary || project.title,
      aspect: "portrait",
      mood_tags: input.mood_tags.length > 0 ? input.mood_tags : ["Golden Hour"],
      is_before_after: false,
      raw_image_url: null,
      sort_order: 1,
    };
    store.project_photos.push(coverPhoto);
    return { ...project, photos: [coverPhoto] };
  });
}

export async function updateProject(
  id: string,
  patch: Partial<
    Pick<
      Project,
      | "title"
      | "category"
      | "location"
      | "event_date"
      | "summary"
      | "client_testimonial"
      | "is_featured"
      | "cover_image_url"
    >
  > & {
    add_photo?: {
      image_url: string;
      caption: string;
      aspect: "portrait" | "landscape";
      mood_tags: MoodTag[];
      is_before_after?: boolean;
      raw_image_url?: string | null;
    };
    remove_photo_id?: string;
    reorder_photo?: { photo_id: string; direction: "up" | "down" };
  }
) {
  return mutateStore((store) => {
    const project = store.projects.find((p) => p.id === id);
    if (!project) return null;

    if (patch.title !== undefined) project.title = patch.title.trim();
    if (patch.category !== undefined) project.category = patch.category;
    if (patch.location !== undefined) project.location = patch.location.trim();
    if (patch.event_date !== undefined) project.event_date = patch.event_date;
    if (patch.summary !== undefined) project.summary = patch.summary.trim();
    if (patch.client_testimonial !== undefined) {
      project.client_testimonial = patch.client_testimonial.trim();
    }
    if (patch.is_featured !== undefined) project.is_featured = patch.is_featured;
    if (patch.cover_image_url !== undefined) {
      project.cover_image_url = patch.cover_image_url.trim();
    }

    if (patch.add_photo) {
      const existing = store.project_photos.filter((ph) => ph.project_id === id);
      const nextOrder =
        existing.reduce((max, ph) => Math.max(max, ph.sort_order), 0) + 1;
      store.project_photos.push({
        id: `ph-${crypto.randomBytes(4).toString("hex")}`,
        project_id: id,
        image_url: patch.add_photo.image_url.trim(),
        blurhash: "",
        caption: patch.add_photo.caption.trim(),
        aspect: patch.add_photo.aspect,
        mood_tags:
          patch.add_photo.mood_tags.length > 0
            ? patch.add_photo.mood_tags
            : ["Golden Hour"],
        is_before_after: Boolean(patch.add_photo.is_before_after),
        raw_image_url: patch.add_photo.raw_image_url?.trim() || null,
        sort_order: nextOrder,
      });
    }

    if (patch.remove_photo_id) {
      store.project_photos = store.project_photos.filter(
        (ph) => !(ph.project_id === id && ph.id === patch.remove_photo_id)
      );
    }

    if (patch.reorder_photo) {
      const list = store.project_photos
        .filter((ph) => ph.project_id === id)
        .sort((a, b) => a.sort_order - b.sort_order);
      const idx = list.findIndex((ph) => ph.id === patch.reorder_photo?.photo_id);
      const swapIdx =
        patch.reorder_photo.direction === "up" ? idx - 1 : idx + 1;
      if (idx >= 0 && swapIdx >= 0 && swapIdx < list.length) {
        const tmp = list[idx].sort_order;
        list[idx].sort_order = list[swapIdx].sort_order;
        list[swapIdx].sort_order = tmp;
      }
    }

    return {
      ...project,
      photos: store.project_photos
        .filter((ph) => ph.project_id === id)
        .sort((a, b) => a.sort_order - b.sort_order),
    };
  });
}

export async function deleteProject(id: string) {
  return mutateStore((store) => {
    const before = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== id);
    store.project_photos = store.project_photos.filter(
      (ph) => ph.project_id !== id
    );
    return store.projects.length < before;
  });
}

export async function getBookedDates(): Promise<BookedDate[]> {
  const store = await readStore();
  return store.booked_dates.slice().sort((a, b) => a.date.localeCompare(b.date));
}

export async function upsertBookedDate(input: {
  date: string;
  category: Category;
  status: BookedDateStatus;
  notes: string;
}) {
  return mutateStore((store) => {
    const existing = store.booked_dates.find((b) => b.date === input.date);
    if (existing) {
      existing.category = input.category;
      existing.status = input.status;
      existing.notes = input.notes.trim();
      return existing;
    }
    const created: BookedDate = {
      id: `bd-${crypto.randomBytes(4).toString("hex")}`,
      date: input.date,
      category: input.category,
      status: input.status,
      notes: input.notes.trim(),
    };
    store.booked_dates.push(created);
    return created;
  });
}

export async function deleteBookedDate(date: string) {
  return mutateStore((store) => {
    const before = store.booked_dates.length;
    store.booked_dates = store.booked_dates.filter((b) => b.date !== date);
    return store.booked_dates.length < before;
  });
}

export async function getPackages(category?: Category): Promise<StudioPackage[]> {
  const store = await readStore();
  return category
    ? store.packages.filter((p) => p.category === category)
    : store.packages;
}

export async function updatePackage(
  id: string,
  patch: Partial<
    Pick<
      StudioPackage,
      "name" | "tagline" | "duration" | "starting_price" | "features" | "addons"
    >
  >
) {
  return mutateStore((store) => {
    const pkg = store.packages.find((p) => p.id === id);
    if (!pkg) return null;
    if (patch.name !== undefined) pkg.name = patch.name.trim();
    if (patch.tagline !== undefined) pkg.tagline = patch.tagline.trim();
    if (patch.duration !== undefined) pkg.duration = patch.duration.trim();
    if (patch.starting_price !== undefined) {
      pkg.starting_price = Math.max(0, Math.round(patch.starting_price));
    }
    if (patch.features !== undefined) pkg.features = patch.features;
    if (patch.addons !== undefined) pkg.addons = patch.addons;
    return pkg;
  });
}

export async function getAllClientGalleries() {
  const store = await readStore();
  return store.client_galleries.map((gal) => ({
    ...gal,
    photos: store.client_photos.filter((cp) => cp.gallery_id === gal.id),
  }));
}

export async function getClientGalleryByCode(code: string) {
  const normalized = code.trim().toUpperCase();
  const store = await readStore();
  const gallery = store.client_galleries.find(
    (g) => g.access_code.toUpperCase() === normalized
  );
  if (!gallery) return null;
  const photos = store.client_photos.filter((p) => p.gallery_id === gallery.id);
  return { ...gallery, photos };
}

export async function createClientGallery(input: {
  client_name: string;
  category: Category;
  access_code?: string;
  max_selection: number;
  expires_at: string;
  status?: GalleryStatus;
}) {
  return mutateStore((store) => {
    const prefix = input.category === "wisuda" ? "WSD" : "NKH";
    const generated = `${prefix}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const code = (input.access_code?.trim() || generated).toUpperCase();
    if (
      store.client_galleries.some(
        (g) => g.access_code.toUpperCase() === code
      )
    ) {
      throw new Error("Kode akses sudah digunakan galeri lain.");
    }

    const gallery: ClientGallery = {
      id: `gal-${crypto.randomBytes(4).toString("hex")}`,
      client_name: input.client_name.trim(),
      category: input.category,
      access_code: code,
      max_selection: Math.max(1, Math.round(input.max_selection)),
      expires_at: input.expires_at,
      status: input.status || "proofing",
      is_demo: false,
    };
    store.client_galleries.unshift(gallery);

    // Attach starter sample photos matching category so newly created galleries are immediately previewable.
    const starterPool =
      input.category === "wisuda"
        ? [
            { title: "Frame 01", url: "/images/wisuda-hero.jpg", aspect: "portrait" as const },
            { title: "Frame 02", url: "/images/wisuda-candid-group.jpg", aspect: "landscape" as const },
            { title: "Frame 03", url: "/images/wisuda-indoor-library.jpg", aspect: "portrait" as const },
            { title: "Frame 04", url: "/images/wisuda-family.jpg", aspect: "landscape" as const },
          ]
        : [
            { title: "Frame 01", url: "/images/nikah-hero.jpg", aspect: "portrait" as const },
            { title: "Frame 02", url: "/images/nikah-detail-rings.jpg", aspect: "landscape" as const },
            { title: "Frame 03", url: "/images/nikah-outdoor-golden.jpg", aspect: "landscape" as const },
            { title: "Frame 04", url: "/images/nikah-bw-procession.jpg", aspect: "landscape" as const },
          ];

    const photos: ClientPhoto[] = starterPool.map((item) => ({
      id: `cp-${crypto.randomBytes(4).toString("hex")}`,
      gallery_id: gallery.id,
      title: item.title,
      aspect: item.aspect,
      web_url: item.url,
      original_url: item.url,
      is_selected: false,
      client_note: null,
    }));
    store.client_photos.push(...photos);

    return { ...gallery, photos };
  });
}

export async function updateClientGallery(
  code: string,
  patch: Partial<Pick<ClientGallery, "status" | "max_selection" | "expires_at">>
) {
  return mutateStore((store) => {
    const normalized = code.trim().toUpperCase();
    const gallery = store.client_galleries.find(
      (g) => g.access_code.toUpperCase() === normalized
    );
    if (!gallery) return null;
    if (patch.status !== undefined) gallery.status = patch.status;
    if (patch.max_selection !== undefined) {
      gallery.max_selection = Math.max(1, Math.round(patch.max_selection));
    }
    if (patch.expires_at !== undefined) gallery.expires_at = patch.expires_at;
    return {
      ...gallery,
      photos: store.client_photos.filter((p) => p.gallery_id === gallery.id),
    };
  });
}

export async function updateClientPhotoSelection(
  code: string,
  photoId: string,
  input: { is_selected?: boolean; client_note?: string | null }
) {
  return mutateStore((store) => {
    const normalized = code.trim().toUpperCase();
    const gallery = store.client_galleries.find(
      (g) => g.access_code.toUpperCase() === normalized
    );
    if (!gallery) return { error: "Galeri tidak ditemukan." as const };

    const photos = store.client_photos.filter((p) => p.gallery_id === gallery.id);
    const photo = photos.find((p) => p.id === photoId);
    if (!photo) return { error: "Foto tidak ditemukan." as const };

    if (input.is_selected === true && !photo.is_selected) {
      const currentCount = photos.filter((p) => p.is_selected).length;
      if (currentCount >= gallery.max_selection) {
        return {
          error: `Batas maksimal ${gallery.max_selection} foto pilihan sudah tercapai. Hapus satu pilihan untuk mengganti.`,
        };
      }
      photo.is_selected = true;
    } else if (input.is_selected === false) {
      photo.is_selected = false;
    }

    if (input.client_note !== undefined) {
      photo.client_note = input.client_note?.trim() || null;
    }

    return {
      photo,
      selectedCount: photos.filter((p) => p.is_selected).length,
      maxSelection: gallery.max_selection,
    };
  });
}

export async function deleteClientGallery(code: string) {
  return mutateStore((store) => {
    const normalized = code.trim().toUpperCase();
    const gallery = store.client_galleries.find(
      (g) => g.access_code.toUpperCase() === normalized
    );
    if (!gallery) return false;
    store.client_galleries = store.client_galleries.filter(
      (g) => g.id !== gallery.id
    );
    store.client_photos = store.client_photos.filter(
      (p) => p.gallery_id !== gallery.id
    );
    return true;
  });
}
