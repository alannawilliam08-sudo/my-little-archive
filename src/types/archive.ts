export type Locale = "en" | "vi";

export interface MediaAttachment {
  id: string;
  path?: string;
  url: string;
  type: "image" | "video";
  caption?: string;
}

export interface JournalEntry {
  id: string;
  user_id?: string;
  title: string;
  content: string;
  prompt?: string | null;
  entry_date: string; // YYYY-MM-DD
  tags: string[];
  media: MediaAttachment[];
  is_draft: boolean;
  created_at: string;
  updated_at: string;
}

export interface MemoryPhoto {
  id: string;
  path?: string;
  url: string;
  caption?: string;
}

export interface MemoryItem {
  id: string;
  user_id?: string;
  caption: string;
  story: string;
  memory_date: string; // YYYY-MM-DD
  photos: MemoryPhoto[];
  people: string[];
  location_name: string | null;
  latitude: number | null;
  longitude: number | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface YearReflections {
  biggest_achievements: string;
  best_memories: string;
  hardest_challenges: string;
  how_i_changed: string;
  lessons_learned: string;
}

export interface YearEntry {
  id: string;
  user_id?: string;
  year: number;
  three_words: [string, string, string];
  reflections: YearReflections;
  people_who_mattered: string[];
  letter_to_past_self: string;
  curated_memory_ids: string[];
  direct_photos: MemoryPhoto[];
  created_at: string;
  updated_at: string;
}

export interface ArchiveUser {
  id: string;
  email: string;
  name?: string;
  isPreview: boolean;
}

export const DEFAULT_JOURNAL_TAGS = [
  "Happiness",
  "School",
  "Family",
  "Travel",
  "Thoughts",
] as const;
