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

// -----------------------------------------------------------------------------
// Phase 2: Self-Discovery Types
// -----------------------------------------------------------------------------

export type VisionItemType = "image" | "quote" | "goal";

export interface VisionItem {
  id: string;
  user_id?: string;
  year: number;
  type: VisionItemType;
  title?: string | null;
  content: string;
  image_url: string | null;
  image_path?: string | null;
  deadline: string | null; // YYYY-MM-DD
  is_realized: boolean;
  realized_note: string | null;
  created_at: string;
}

export type LetterRecipientType =
  | "future_self"
  | "past_self"
  | "birthday"
  | "goal_achieved"
  | "year_end";

export interface LetterItem {
  id: string;
  user_id?: string;
  title: string;
  recipient_type: LetterRecipientType;
  /** Redacted to null when sealed/locked before unlock_date */
  content: string | null;
  written_date: string; // YYYY-MM-DD
  unlock_date: string; // YYYY-MM-DD
  is_opened: boolean;
  created_at: string;
}

export interface AboutSnapshot {
  id: string;
  user_id?: string;
  /** null represents the live Current active profile */
  year: number | null;
  personality_values: string;
  interests_hobbies: string;
  beliefs: string;
  want_to_learn: string;
  strengths_weaknesses: string;
  changing_perspectives: string;
  updated_at: string;
}

export function getLocalTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

export function isLetterLocked(
  letter: Pick<LetterItem, "recipient_type" | "unlock_date">,
  todayIso: string = getLocalTodayIso()
): boolean {
  if (letter.recipient_type === "past_self") return false;
  return letter.unlock_date > todayIso;
}



// -----------------------------------------------------------------------------
// Phase 3: Memory Experience Types
// -----------------------------------------------------------------------------

export interface YearSong {
  id: string;
  user_id?: string;
  year: number;
  title: string;
  artist: string;
  note: string | null;
  media_url: string | null;
  created_at: string;
}

export type FavoriteCategory = "book" | "movie" | "quote";

export interface FavoriteItem {
  id: string;
  user_id?: string;
  category: FavoriteCategory;
  title: string;
  creator: string | null;
  note: string | null;
  created_at: string;
}

export interface BucketListItem {
  id: string;
  user_id?: string;
  title: string;
  category: string | null;
  is_completed: boolean;
  completed_date: string | null; // YYYY-MM-DD
  memory_note: string | null;
  created_at: string;
}
