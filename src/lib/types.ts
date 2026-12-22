export type Category = "wisuda" | "nikahan";

export type MoodTag =
  | "Golden Hour"
  | "Editorial B&W"
  | "Intimate Indoor"
  | "Outdoor Candid";

export const MOOD_TAGS: MoodTag[] = [
  "Golden Hour",
  "Editorial B&W",
  "Intimate Indoor",
  "Outdoor Candid",
];

export type GalleryStatus = "proofing" | "editing" | "delivered";
export type BookedDateStatus = "booked" | "blocked";

export interface ProjectPhoto {
  id: string;
  project_id: string;
  image_url: string;
  blurhash: string;
  caption: string;
  aspect: "portrait" | "landscape";
  mood_tags: MoodTag[];
  is_before_after: boolean;
  raw_image_url: string | null;
  sort_order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: Category;
  location: string;
  event_date: string;
  summary: string;
  client_testimonial: string;
  testimonial_author: string;
  cover_image_url: string;
  is_featured: boolean;
  is_demo: boolean;
  created_at: string;
}

export interface ClientPhoto {
  id: string;
  gallery_id: string;
  title: string;
  aspect: "portrait" | "landscape";
  web_url: string;
  original_url: string;
  is_selected: boolean;
  client_note: string | null;
}

export interface ClientGallery {
  id: string;
  client_name: string;
  category: Category;
  access_code: string;
  max_selection: number;
  expires_at: string;
  status: GalleryStatus;
  is_demo: boolean;
}

export interface BookedDate {
  id: string;
  date: string; // YYYY-MM-DD
  category: Category;
  status: BookedDateStatus;
  notes: string;
}

export interface PackageAddon {
  id: string;
  name: string;
  price: number;
  unit: string;
}

export interface StudioPackage {
  id: string;
  category: Category;
  name: string;
  tagline: string;
  duration: string;
  starting_price: number;
  features: string[];
  addons: PackageAddon[];
}

export interface StoreData {
  projects: Project[];
  project_photos: ProjectPhoto[];
  client_galleries: ClientGallery[];
  client_photos: ClientPhoto[];
  booked_dates: BookedDate[];
  packages: StudioPackage[];
}
