"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  isLetterLocked,
  type AboutSnapshot,
  type ArchiveUser,
  type BucketListItem,
  type FavoriteItem,
  type JournalEntry,
  type LetterItem,
  type MediaAttachment,
  type MemoryItem,
  type MemoryPhoto,
  type VisionItem,
  type YearEntry,
  type YearSong,
} from "@/types/archive";
import {
  SEED_ABOUT_SNAPSHOTS,
  SEED_BUCKET_LIST,
  SEED_FAVORITES,
  SEED_JOURNALS,
  SEED_LETTERS,
  SEED_MEMORIES,
  SEED_VISION_ITEMS,
  SEED_YEARS,
  SEED_YEAR_SONGS,
} from "@/lib/seed-data";
import { createClient } from "@/lib/supabase/client";
import { PREVIEW_COOKIE_NAME } from "@/lib/supabase/config";

const STORAGE_KEY = "mla_preview_archive_v1";

interface PersistedPreviewState {
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  visionItems: VisionItem[];
  letters: LetterItem[];
  aboutSnapshots: AboutSnapshot[];
  yearSongs: YearSong[];
  favorites: FavoriteItem[];
  bucketList: BucketListItem[];
}

interface ArchiveContextValue {
  user: ArchiveUser | null;
  loading: boolean;
  // Phase 1
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  // Phase 2
  visionItems: VisionItem[];
  /** Letters with time-lock strictly enforced (locked letters have content: null) */
  letters: LetterItem[];
  aboutSnapshots: AboutSnapshot[];
  // Phase 3
  yearSongs: YearSong[];
  favorites: FavoriteItem[];
  bucketList: BucketListItem[];
  // Journal CRUD
  upsertJournal: (
    entry: Omit<JournalEntry, "id" | "created_at" | "updated_at"> & {
      id?: string;
      created_at?: string;
    }
  ) => Promise<JournalEntry>;
  deleteJournal: (id: string) => Promise<void>;
  // Memory CRUD
  upsertMemory: (
    memory: Omit<MemoryItem, "id" | "created_at" | "updated_at"> & {
      id?: string;
      created_at?: string;
    }
  ) => Promise<MemoryItem>;
  deleteMemory: (id: string) => Promise<void>;
  // Years CRUD
  upsertYear: (
    yearEntry: Omit<YearEntry, "id" | "created_at" | "updated_at"> & {
      id?: string;
      created_at?: string;
    }
  ) => Promise<YearEntry>;
  createYearChapter: (year: number) => Promise<YearEntry>;
  // Dream Board (Vision Items) CRUD
  upsertVisionItem: (
    item: Omit<VisionItem, "id" | "created_at"> & {
      id?: string;
      created_at?: string;
    }
  ) => Promise<VisionItem>;
  deleteVisionItem: (id: string) => Promise<void>;
  setVisionRealized: (
    id: string,
    isRealized: boolean,
    realizedNote?: string | null
  ) => Promise<void>;
  // Letters CRUD
  createLetter: (
    letter: Omit<LetterItem, "id" | "created_at" | "is_opened"> & {
      content: string;
    }
  ) => Promise<LetterItem>;
  markLetterOpened: (id: string) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  // About Me CRUD
  upsertCurrentAbout: (
    profile: Omit<AboutSnapshot, "id" | "year" | "updated_at"> & {
      id?: string;
    }
  ) => Promise<AboutSnapshot>;
  saveAnnualAboutSnapshot: (year: number) => Promise<AboutSnapshot>;
  // Phase 3: Music of My Year CRUD
  addYearSong: (
    song: Omit<YearSong, "id" | "created_at">
  ) => Promise<YearSong>;
  deleteYearSong: (id: string) => Promise<void>;
  // Phase 3: Favorites Shelf CRUD
  addFavorite: (
    fav: Omit<FavoriteItem, "id" | "created_at">
  ) => Promise<FavoriteItem>;
  deleteFavorite: (id: string) => Promise<void>;
  // Phase 3: Soft Bucket List CRUD
  addBucketItem: (
    item: Omit<BucketListItem, "id" | "created_at" | "is_completed" | "completed_date" | "memory_note">
  ) => Promise<BucketListItem>;
  setBucketCompleted: (
    id: string,
    isCompleted: boolean,
    completedDate?: string | null,
    memoryNote?: string | null
  ) => Promise<void>;
  deleteBucketItem: (id: string) => Promise<void>;
  // Media upload
  uploadMediaFile: (
    file: File,
    folder: "journals" | "memories" | "years" | "vision"
  ) => Promise<MediaAttachment>;
  // Demo / Auth actions
  resetPreviewData: () => void;
  signOut: () => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyAboutProfile(id?: string): AboutSnapshot {
  return {
    id: id || makeId("abt-current"),
    year: null,
    personality_values: "",
    interests_hobbies: "",
    beliefs: "",
    want_to_learn: "",
    strengths_weaknesses: "",
    changing_perspectives: "",
    updated_at: new Date().toISOString(),
  };
}

function readPreviewState(): PersistedPreviewState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedPreviewState>;
      const existingJournals = Array.isArray(parsed.journals)
        ? parsed.journals
        : SEED_JOURNALS;
      const existingMemories = Array.isArray(parsed.memories)
        ? parsed.memories
        : SEED_MEMORIES;

      // Gently merge Phase 3 On-This-Day / Hội An demo entries for existing preview users who haven't had Phase 3 hydrated yet
      const needsPhase3Migration = !Array.isArray(parsed.yearSongs);
      const journals = needsPhase3Migration
        ? [
            ...existingJournals,
            ...SEED_JOURNALS.filter(
              (sj) => !existingJournals.some((ej) => ej.id === sj.id)
            ),
          ]
        : existingJournals;
      const memories = needsPhase3Migration
        ? [
            ...existingMemories,
            ...SEED_MEMORIES.filter(
              (sm) => !existingMemories.some((em) => em.id === sm.id)
            ),
          ]
        : existingMemories;

      return {
        journals,
        memories,
        years: Array.isArray(parsed.years) ? parsed.years : SEED_YEARS,
        visionItems: Array.isArray(parsed.visionItems)
          ? parsed.visionItems
          : SEED_VISION_ITEMS,
        letters: Array.isArray(parsed.letters) ? parsed.letters : SEED_LETTERS,
        aboutSnapshots: Array.isArray(parsed.aboutSnapshots)
          ? parsed.aboutSnapshots
          : SEED_ABOUT_SNAPSHOTS,
        yearSongs: Array.isArray(parsed.yearSongs)
          ? parsed.yearSongs
          : SEED_YEAR_SONGS,
        favorites: Array.isArray(parsed.favorites)
          ? parsed.favorites
          : SEED_FAVORITES,
        bucketList: Array.isArray(parsed.bucketList)
          ? parsed.bucketList
          : SEED_BUCKET_LIST,
      };
    }
  } catch {
    // Fallback to seed data
  }
  return {
    journals: SEED_JOURNALS,
    memories: SEED_MEMORIES,
    years: SEED_YEARS,
    visionItems: SEED_VISION_ITEMS,
    letters: SEED_LETTERS,
    aboutSnapshots: SEED_ABOUT_SNAPSHOTS,
    yearSongs: SEED_YEAR_SONGS,
    favorites: SEED_FAVORITES,
    bucketList: SEED_BUCKET_LIST,
  };
}

function savePreviewState(state: PersistedPreviewState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in preview mode
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function enforceLetterLock(letter: LetterItem): LetterItem {
  if (isLetterLocked(letter)) {
    return { ...letter, content: null };
  }
  return letter;
}

export function ArchiveProvider({
  initialUser,
  children,
}: {
  initialUser: ArchiveUser | null;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<ArchiveUser | null>(initialUser);
  const [loading, setLoading] = useState<boolean>(true);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [years, setYears] = useState<YearEntry[]>([]);
  const [visionItems, setVisionItems] = useState<VisionItem[]>([]);
  const [rawLetters, setRawLetters] = useState<LetterItem[]>([]);
  const [aboutSnapshots, setAboutSnapshots] = useState<AboutSnapshot[]>([]);
  const [yearSongs, setYearSongs] = useState<YearSong[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [bucketList, setBucketList] = useState<BucketListItem[]>([]);

  const hydrateSignedUrls = useCallback(
    async <T extends { path?: string; url: string }>(items: T[]): Promise<T[]> => {
      const supabase = createClient();
      if (!supabase) return items;

      return Promise.all(
        items.map(async (item) => {
          if (!item.path) return item;
          const { data } = await supabase.storage
            .from("archive-media")
            .createSignedUrl(item.path, 60 * 60 * 12);
          if (data?.signedUrl) {
            return { ...item, url: data.signedUrl };
          }
          return item;
        })
      );
    },
    []
  );

  // Load initial archive data (Phase 1 + Phase 2 + Phase 3)
  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }

      if (user.isPreview) {
        const state = readPreviewState();
        if (!active) return;
        setJournals(state.journals);
        setMemories(state.memories);
        setYears(state.years);
        setVisionItems(state.visionItems);
        setRawLetters(state.letters);
        setAboutSnapshots(state.aboutSnapshots);
        setYearSongs(state.yearSongs);
        setFavorites(state.favorites);
        setBucketList(state.bucketList);
        setLoading(false);
        return;
      }

      const supabase = createClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [jRes, mRes, yRes, vRes, lRes, aRes, sRes, fRes, bRes] =
        await Promise.all([
          supabase
            .from("journals")
            .select("*")
            .order("entry_date", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase
            .from("memories")
            .select("*")
            .order("memory_date", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase.from("years").select("*").order("year", { ascending: false }),
          supabase
            .from("vision_items")
            .select("*")
            .order("year", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase
            .from("letters_safe")
            .select("*")
            .order("unlock_date", { ascending: false })
            .order("written_date", { ascending: false }),
          supabase
            .from("about_snapshots")
            .select("*")
            .order("year", { ascending: false, nullsFirst: true }),
          supabase
            .from("year_songs")
            .select("*")
            .order("year", { ascending: false })
            .order("created_at", { ascending: true }),
          supabase
            .from("favorites")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("bucket_list")
            .select("*")
            .order("is_completed", { ascending: true })
            .order("created_at", { ascending: false }),
        ]);

      if (!active) return;

      const rawJournals = (jRes.data ?? []) as JournalEntry[];
      const rawMemories = (mRes.data ?? []) as MemoryItem[];
      const rawYears = (yRes.data ?? []) as YearEntry[];
      const rawVisions = (vRes.data ?? []) as VisionItem[];

      let fetchedLetters: LetterItem[] = [];
      if (lRes.error) {
        const fallback = await supabase
          .from("letters")
          .select("*")
          .order("unlock_date", { ascending: false })
          .order("written_date", { ascending: false });
        fetchedLetters = ((fallback.data ?? []) as LetterItem[]).map(
          enforceLetterLock
        );
      } else {
        fetchedLetters = ((lRes.data ?? []) as LetterItem[]).map(
          enforceLetterLock
        );
      }

      const rawAbout = (aRes.data ?? []) as AboutSnapshot[];
      const rawSongs = (sRes.data ?? []) as YearSong[];
      const rawFavorites = (fRes.data ?? []) as FavoriteItem[];
      const rawBucket = (bRes.data ?? []) as BucketListItem[];

      const hydratedJournals = await Promise.all(
        rawJournals.map(async (j) => ({
          ...j,
          tags: Array.isArray(j.tags) ? j.tags : [],
          media: await hydrateSignedUrls(Array.isArray(j.media) ? j.media : []),
        }))
      );

      const hydratedMemories = await Promise.all(
        rawMemories.map(async (m) => ({
          ...m,
          people: Array.isArray(m.people) ? m.people : [],
          photos: await hydrateSignedUrls(Array.isArray(m.photos) ? m.photos : []),
        }))
      );

      const hydratedYears = await Promise.all(
        rawYears.map(async (y) => {
          const words = Array.isArray(y.three_words) ? y.three_words : ["", "", ""];
          return {
            ...y,
            three_words: [
              words[0] ?? "",
              words[1] ?? "",
              words[2] ?? "",
            ] as [string, string, string],
            people_who_mattered: Array.isArray(y.people_who_mattered)
              ? y.people_who_mattered
              : [],
            curated_memory_ids: Array.isArray(y.curated_memory_ids)
              ? y.curated_memory_ids
              : [],
            direct_photos: await hydrateSignedUrls(
              Array.isArray(y.direct_photos) ? y.direct_photos : []
            ),
          };
        })
      );

      const hydratedVisions = await Promise.all(
        rawVisions.map(async (v) => {
          if (v.image_path) {
            const { data } = await supabase.storage
              .from("archive-media")
              .createSignedUrl(v.image_path, 60 * 60 * 12);
            if (data?.signedUrl) {
              return { ...v, image_url: data.signedUrl };
            }
          }
          return v;
        })
      );

      const normalizedAbout = rawAbout.some((s) => s.year === null)
        ? rawAbout
        : [createEmptyAboutProfile(), ...rawAbout];

      if (!active) return;
      setJournals(hydratedJournals);
      setMemories(hydratedMemories);
      setYears(hydratedYears);
      setVisionItems(hydratedVisions);
      setRawLetters(fetchedLetters);
      setAboutSnapshots(normalizedAbout);
      setYearSongs(rawSongs);
      setFavorites(rawFavorites);
      setBucketList(rawBucket);
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [user, hydrateSignedUrls]);

  // Persist preview changes automatically
  useEffect(() => {
    if (!loading && user?.isPreview) {
      savePreviewState({
        journals,
        memories,
        years,
        visionItems,
        letters: rawLetters,
        aboutSnapshots,
        yearSongs,
        favorites,
        bucketList,
      });
    }
  }, [
    journals,
    memories,
    years,
    visionItems,
    rawLetters,
    aboutSnapshots,
    yearSongs,
    favorites,
    bucketList,
    loading,
    user,
  ]);

  const safeLetters = useMemo(
    () => rawLetters.map(enforceLetterLock),
    [rawLetters]
  );

  // ---------------------------------------------------------------------------
  // Phase 1 CRUD
  // ---------------------------------------------------------------------------
  const upsertJournal = useCallback(
    async (
      entry: Omit<JournalEntry, "id" | "created_at" | "updated_at"> & {
        id?: string;
        created_at?: string;
      }
    ): Promise<JournalEntry> => {
      const now = new Date().toISOString();
      const id = entry.id || makeId("jrn");
      const fullEntry: JournalEntry = {
        ...entry,
        id,
        user_id: user?.id,
        created_at: entry.created_at ?? now,
        updated_at: now,
      };

      if (!user || user.isPreview) {
        setJournals((prev) => {
          const exists = prev.some((j) => j.id === id);
          const next = exists
            ? prev.map((j) => (j.id === id ? fullEntry : j))
            : [fullEntry, ...prev];
          return next.sort((a, b) => b.entry_date.localeCompare(a.entry_date));
        });
        return fullEntry;
      }

      const supabase = createClient();
      if (!supabase) return fullEntry;

      const payload = {
        id,
        user_id: user.id,
        title: fullEntry.title,
        content: fullEntry.content,
        prompt: fullEntry.prompt ?? null,
        entry_date: fullEntry.entry_date,
        tags: fullEntry.tags,
        media: fullEntry.media.map(({ id: mid, path, url, type, caption }) => ({
          id: mid,
          path,
          url: path ? "" : url,
          type,
          caption,
        })),
        is_draft: fullEntry.is_draft,
      };

      const { data, error } = await supabase
        .from("journals")
        .upsert(payload)
        .select()
        .single();

      if (error) throw error;

      const saved: JournalEntry = {
        ...(data as JournalEntry),
        media: fullEntry.media,
      };

      setJournals((prev) => {
        const exists = prev.some((j) => j.id === saved.id);
        const next = exists
          ? prev.map((j) => (j.id === saved.id ? saved : j))
          : [saved, ...prev];
        return next.sort((a, b) => b.entry_date.localeCompare(a.entry_date));
      });

      return saved;
    },
    [user]
  );

  const deleteJournal = useCallback(
    async (id: string) => {
      setJournals((prev) => prev.filter((j) => j.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("journals").delete().eq("id", id);
    },
    [user]
  );

  const upsertMemory = useCallback(
    async (
      memory: Omit<MemoryItem, "id" | "created_at" | "updated_at"> & {
        id?: string;
        created_at?: string;
      }
    ): Promise<MemoryItem> => {
      const now = new Date().toISOString();
      const id = memory.id || makeId("mem");
      const fullMemory: MemoryItem = {
        ...memory,
        id,
        user_id: user?.id,
        created_at: memory.created_at ?? now,
        updated_at: now,
      };

      const applyLocal = (saved: MemoryItem) => {
        setMemories((prev) => {
          const cleared = saved.is_featured
            ? prev.map((m) =>
                m.id === saved.id ? m : { ...m, is_featured: false }
              )
            : prev;
          const exists = cleared.some((m) => m.id === saved.id);
          const next = exists
            ? cleared.map((m) => (m.id === saved.id ? saved : m))
            : [saved, ...cleared];
          return next.sort((a, b) => b.memory_date.localeCompare(a.memory_date));
        });
      };

      if (!user || user.isPreview) {
        applyLocal(fullMemory);
        return fullMemory;
      }

      const supabase = createClient();
      if (!supabase) return fullMemory;

      if (fullMemory.is_featured) {
        await supabase
          .from("memories")
          .update({ is_featured: false })
          .neq("id", id);
      }

      const payload = {
        id,
        user_id: user.id,
        caption: fullMemory.caption,
        story: fullMemory.story,
        memory_date: fullMemory.memory_date,
        photos: fullMemory.photos.map(({ id: pid, path, url, caption }) => ({
          id: pid,
          path,
          url: path ? "" : url,
          caption,
        })),
        people: fullMemory.people,
        location_name: fullMemory.location_name,
        latitude: fullMemory.latitude,
        longitude: fullMemory.longitude,
        is_featured: fullMemory.is_featured,
      };

      const { data, error } = await supabase
        .from("memories")
        .upsert(payload)
        .select()
        .single();

      if (error) throw error;

      const saved: MemoryItem = {
        ...(data as MemoryItem),
        photos: fullMemory.photos,
      };
      applyLocal(saved);
      return saved;
    },
    [user]
  );

  const deleteMemory = useCallback(
    async (id: string) => {
      setMemories((prev) => prev.filter((m) => m.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("memories").delete().eq("id", id);
    },
    [user]
  );

  const upsertYear = useCallback(
    async (
      yearEntry: Omit<YearEntry, "id" | "created_at" | "updated_at"> & {
        id?: string;
        created_at?: string;
      }
    ): Promise<YearEntry> => {
      const now = new Date().toISOString();
      const id = yearEntry.id || makeId(`yr-${yearEntry.year}`);
      const fullYear: YearEntry = {
        ...yearEntry,
        id,
        user_id: user?.id,
        created_at: yearEntry.created_at ?? now,
        updated_at: now,
      };

      const applyLocal = (saved: YearEntry) => {
        setYears((prev) => {
          const exists = prev.some((y) => y.year === saved.year);
          const next = exists
            ? prev.map((y) => (y.year === saved.year ? saved : y))
            : [saved, ...prev];
          return next.sort((a, b) => b.year - a.year);
        });
      };

      if (!user || user.isPreview) {
        applyLocal(fullYear);
        return fullYear;
      }

      const supabase = createClient();
      if (!supabase) return fullYear;

      const payload = {
        id,
        user_id: user.id,
        year: fullYear.year,
        three_words: fullYear.three_words,
        reflections: fullYear.reflections,
        people_who_mattered: fullYear.people_who_mattered,
        letter_to_past_self: fullYear.letter_to_past_self,
        curated_memory_ids: fullYear.curated_memory_ids,
        direct_photos: fullYear.direct_photos.map(
          ({ id: pid, path, url, caption }: MemoryPhoto) => ({
            id: pid,
            path,
            url: path ? "" : url,
            caption,
          })
        ),
      };

      const { data, error } = await supabase
        .from("years")
        .upsert(payload, { onConflict: "user_id,year" })
        .select()
        .single();

      if (error) throw error;

      const saved: YearEntry = {
        ...(data as YearEntry),
        direct_photos: fullYear.direct_photos,
      };
      applyLocal(saved);
      return saved;
    },
    [user]
  );

  const createYearChapter = useCallback(
    async (year: number): Promise<YearEntry> => {
      const existing = years.find((y) => y.year === year);
      if (existing) return existing;

      return upsertYear({
        year,
        three_words: ["", "", ""],
        reflections: {
          biggest_achievements: "",
          best_memories: "",
          hardest_challenges: "",
          how_i_changed: "",
          lessons_learned: "",
        },
        people_who_mattered: [],
        letter_to_past_self: "",
        curated_memory_ids: [],
        direct_photos: [],
      });
    },
    [years, upsertYear]
  );

  // ---------------------------------------------------------------------------
  // Phase 2 CRUD — Dream Board, Letters, About Me
  // ---------------------------------------------------------------------------
  const upsertVisionItem = useCallback(
    async (
      item: Omit<VisionItem, "id" | "created_at"> & {
        id?: string;
        created_at?: string;
      }
    ): Promise<VisionItem> => {
      const now = new Date().toISOString();
      const id = item.id || makeId("vis");
      const fullItem: VisionItem = {
        ...item,
        id,
        user_id: user?.id,
        created_at: item.created_at ?? now,
      };

      const applyLocal = (saved: VisionItem) => {
        setVisionItems((prev) => {
          const exists = prev.some((v) => v.id === saved.id);
          return exists
            ? prev.map((v) => (v.id === saved.id ? saved : v))
            : [saved, ...prev];
        });
      };

      if (!user || user.isPreview) {
        applyLocal(fullItem);
        return fullItem;
      }

      const supabase = createClient();
      if (!supabase) return fullItem;

      const payload = {
        id,
        user_id: user.id,
        year: fullItem.year,
        type: fullItem.type,
        title: fullItem.title ?? null,
        content: fullItem.content,
        image_url: fullItem.image_path ? null : fullItem.image_url,
        image_path: fullItem.image_path ?? null,
        deadline: fullItem.deadline,
        is_realized: fullItem.is_realized,
        realized_note: fullItem.realized_note,
      };

      const { data, error } = await supabase
        .from("vision_items")
        .upsert(payload)
        .select()
        .single();

      if (error) throw error;

      const saved: VisionItem = {
        ...(data as VisionItem),
        image_url: fullItem.image_url,
      };
      applyLocal(saved);
      return saved;
    },
    [user]
  );

  const deleteVisionItem = useCallback(
    async (id: string) => {
      setVisionItems((prev) => prev.filter((v) => v.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("vision_items").delete().eq("id", id);
    },
    [user]
  );

  const setVisionRealized = useCallback(
    async (
      id: string,
      isRealized: boolean,
      realizedNote?: string | null
    ) => {
      setVisionItems((prev) =>
        prev.map((v) =>
          v.id === id
            ? {
                ...v,
                is_realized: isRealized,
                realized_note: isRealized ? realizedNote ?? v.realized_note : null,
              }
            : v
        )
      );

      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase
        .from("vision_items")
        .update({
          is_realized: isRealized,
          realized_note: isRealized ? realizedNote ?? null : null,
        })
        .eq("id", id);
    },
    [user]
  );

  const createLetter = useCallback(
    async (
      letter: Omit<LetterItem, "id" | "created_at" | "is_opened"> & {
        content: string;
      }
    ): Promise<LetterItem> => {
      const now = new Date().toISOString();
      const id = makeId("ltr");
      const effectiveUnlock =
        letter.recipient_type === "past_self"
          ? letter.written_date
          : letter.unlock_date;

      const fullLetter: LetterItem = {
        id,
        user_id: user?.id,
        title: letter.title.trim(),
        recipient_type: letter.recipient_type,
        content: letter.content,
        written_date: letter.written_date,
        unlock_date: effectiveUnlock,
        is_opened: letter.recipient_type === "past_self",
        created_at: now,
      };

      if (!user || user.isPreview) {
        setRawLetters((prev) => [fullLetter, ...prev]);
        return enforceLetterLock(fullLetter);
      }

      const supabase = createClient();
      if (!supabase) return enforceLetterLock(fullLetter);

      const { data, error } = await supabase
        .from("letters")
        .insert({
          id,
          user_id: user.id,
          title: fullLetter.title,
          recipient_type: fullLetter.recipient_type,
          content: fullLetter.content,
          written_date: fullLetter.written_date,
          unlock_date: fullLetter.unlock_date,
          is_opened: fullLetter.is_opened,
        })
        .select()
        .single();

      if (error) throw error;

      const safeSaved = enforceLetterLock(data as LetterItem);
      setRawLetters((prev) => [safeSaved, ...prev]);
      return safeSaved;
    },
    [user]
  );

  const markLetterOpened = useCallback(
    async (id: string) => {
      setRawLetters((prev) =>
        prev.map((l) => (l.id === id ? { ...l, is_opened: true } : l))
      );
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("letters").update({ is_opened: true }).eq("id", id);
    },
    [user]
  );

  const deleteLetter = useCallback(
    async (id: string) => {
      setRawLetters((prev) => prev.filter((l) => l.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("letters").delete().eq("id", id);
    },
    [user]
  );

  const upsertCurrentAbout = useCallback(
    async (
      profile: Omit<AboutSnapshot, "id" | "year" | "updated_at"> & {
        id?: string;
      }
    ): Promise<AboutSnapshot> => {
      const now = new Date().toISOString();
      const existingCurrent = aboutSnapshots.find((s) => s.year === null);
      const id = profile.id || existingCurrent?.id || makeId("abt-current");
      const fullProfile: AboutSnapshot = {
        ...profile,
        id,
        user_id: user?.id,
        year: null,
        updated_at: now,
      };

      const applyLocal = (saved: AboutSnapshot) => {
        setAboutSnapshots((prev) => {
          const exists = prev.some((s) => s.year === null);
          return exists
            ? prev.map((s) => (s.year === null ? saved : s))
            : [saved, ...prev];
        });
      };

      if (!user || user.isPreview) {
        applyLocal(fullProfile);
        return fullProfile;
      }

      const supabase = createClient();
      if (!supabase) return fullProfile;

      const { data, error } = await supabase
        .from("about_snapshots")
        .upsert({
          id,
          user_id: user.id,
          year: null,
          personality_values: fullProfile.personality_values,
          interests_hobbies: fullProfile.interests_hobbies,
          beliefs: fullProfile.beliefs,
          want_to_learn: fullProfile.want_to_learn,
          strengths_weaknesses: fullProfile.strengths_weaknesses,
          changing_perspectives: fullProfile.changing_perspectives,
        })
        .select()
        .single();

      if (error) throw error;
      const saved = data as AboutSnapshot;
      applyLocal(saved);
      return saved;
    },
    [user, aboutSnapshots]
  );

  const saveAnnualAboutSnapshot = useCallback(
    async (year: number): Promise<AboutSnapshot> => {
      const now = new Date().toISOString();
      const current =
        aboutSnapshots.find((s) => s.year === null) ?? createEmptyAboutProfile();
      const existingForYear = aboutSnapshots.find((s) => s.year === year);
      const id = existingForYear?.id || makeId(`abt-${year}`);

      const frozen: AboutSnapshot = {
        id,
        user_id: user?.id,
        year,
        personality_values: current.personality_values,
        interests_hobbies: current.interests_hobbies,
        beliefs: current.beliefs,
        want_to_learn: current.want_to_learn,
        strengths_weaknesses: current.strengths_weaknesses,
        changing_perspectives: current.changing_perspectives,
        updated_at: now,
      };

      const applyLocal = (saved: AboutSnapshot) => {
        setAboutSnapshots((prev) => {
          const exists = prev.some((s) => s.year === year);
          const next = exists
            ? prev.map((s) => (s.year === year ? saved : s))
            : [...prev, saved];
          return next.sort((a, b) => {
            if (a.year === null) return -1;
            if (b.year === null) return 1;
            return b.year - a.year;
          });
        });
      };

      if (!user || user.isPreview) {
        applyLocal(frozen);
        return frozen;
      }

      const supabase = createClient();
      if (!supabase) return frozen;

      const { data, error } = await supabase
        .from("about_snapshots")
        .upsert({
          id,
          user_id: user.id,
          year,
          personality_values: frozen.personality_values,
          interests_hobbies: frozen.interests_hobbies,
          beliefs: frozen.beliefs,
          want_to_learn: frozen.want_to_learn,
          strengths_weaknesses: frozen.strengths_weaknesses,
          changing_perspectives: frozen.changing_perspectives,
        })
        .select()
        .single();

      if (error) throw error;
      const saved = data as AboutSnapshot;
      applyLocal(saved);
      return saved;
    },
    [user, aboutSnapshots]
  );

  // ---------------------------------------------------------------------------
  // Phase 3 CRUD — Year Songs, Favorites Shelf, Soft Bucket List
  // ---------------------------------------------------------------------------
  const addYearSong = useCallback(
    async (song: Omit<YearSong, "id" | "created_at">): Promise<YearSong> => {
      const now = new Date().toISOString();
      const id = makeId("song");
      const fullSong: YearSong = {
        ...song,
        id,
        user_id: user?.id,
        created_at: now,
      };

      if (!user || user.isPreview) {
        setYearSongs((prev) => [...prev, fullSong]);
        return fullSong;
      }

      const supabase = createClient();
      if (!supabase) return fullSong;

      const { data, error } = await supabase
        .from("year_songs")
        .insert({
          id,
          user_id: user.id,
          year: fullSong.year,
          title: fullSong.title,
          artist: fullSong.artist,
          note: fullSong.note,
          media_url: fullSong.media_url,
        })
        .select()
        .single();

      if (error) throw error;
      const saved = data as YearSong;
      setYearSongs((prev) => [...prev, saved]);
      return saved;
    },
    [user]
  );

  const deleteYearSong = useCallback(
    async (id: string) => {
      setYearSongs((prev) => prev.filter((s) => s.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("year_songs").delete().eq("id", id);
    },
    [user]
  );

  const addFavorite = useCallback(
    async (fav: Omit<FavoriteItem, "id" | "created_at">): Promise<FavoriteItem> => {
      const now = new Date().toISOString();
      const id = makeId("fav");
      const fullFav: FavoriteItem = {
        ...fav,
        id,
        user_id: user?.id,
        created_at: now,
      };

      if (!user || user.isPreview) {
        setFavorites((prev) => [fullFav, ...prev]);
        return fullFav;
      }

      const supabase = createClient();
      if (!supabase) return fullFav;

      const { data, error } = await supabase
        .from("favorites")
        .insert({
          id,
          user_id: user.id,
          category: fullFav.category,
          title: fullFav.title,
          creator: fullFav.creator,
          note: fullFav.note,
        })
        .select()
        .single();

      if (error) throw error;
      const saved = data as FavoriteItem;
      setFavorites((prev) => [saved, ...prev]);
      return saved;
    },
    [user]
  );

  const deleteFavorite = useCallback(
    async (id: string) => {
      setFavorites((prev) => prev.filter((f) => f.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("favorites").delete().eq("id", id);
    },
    [user]
  );

  const addBucketItem = useCallback(
    async (
      item: Omit<
        BucketListItem,
        "id" | "created_at" | "is_completed" | "completed_date" | "memory_note"
      >
    ): Promise<BucketListItem> => {
      const now = new Date().toISOString();
      const id = makeId("bkt");
      const fullItem: BucketListItem = {
        ...item,
        id,
        user_id: user?.id,
        is_completed: false,
        completed_date: null,
        memory_note: null,
        created_at: now,
      };

      if (!user || user.isPreview) {
        setBucketList((prev) => [fullItem, ...prev]);
        return fullItem;
      }

      const supabase = createClient();
      if (!supabase) return fullItem;

      const { data, error } = await supabase
        .from("bucket_list")
        .insert({
          id,
          user_id: user.id,
          title: fullItem.title,
          category: fullItem.category,
          is_completed: false,
          completed_date: null,
          memory_note: null,
        })
        .select()
        .single();

      if (error) throw error;
      const saved = data as BucketListItem;
      setBucketList((prev) => [saved, ...prev]);
      return saved;
    },
    [user]
  );

  const setBucketCompleted = useCallback(
    async (
      id: string,
      isCompleted: boolean,
      completedDate?: string | null,
      memoryNote?: string | null
    ) => {
      setBucketList((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                is_completed: isCompleted,
                completed_date: isCompleted ? completedDate ?? null : null,
                memory_note: isCompleted ? memoryNote ?? null : null,
              }
            : b
        )
      );

      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase
        .from("bucket_list")
        .update({
          is_completed: isCompleted,
          completed_date: isCompleted ? completedDate ?? null : null,
          memory_note: isCompleted ? memoryNote ?? null : null,
        })
        .eq("id", id);
    },
    [user]
  );

  const deleteBucketItem = useCallback(
    async (id: string) => {
      setBucketList((prev) => prev.filter((b) => b.id !== id));
      if (!user || user.isPreview) return;
      const supabase = createClient();
      if (!supabase) return;
      await supabase.from("bucket_list").delete().eq("id", id);
    },
    [user]
  );

  // ---------------------------------------------------------------------------
  // Shared Media Upload, Reset & Sign Out
  // ---------------------------------------------------------------------------
  const uploadMediaFile = useCallback(
    async (
      file: File,
      folder: "journals" | "memories" | "years" | "vision"
    ): Promise<MediaAttachment> => {
      const isVideo = file.type.startsWith("video/");
      const id = makeId("media");

      if (!user || user.isPreview) {
        const url = isVideo
          ? URL.createObjectURL(file)
          : await fileToDataUrl(file);
        return {
          id,
          url,
          type: isVideo ? "video" : "image",
          caption: file.name.replace(/\.[^.]+$/, ""),
        };
      }

      const supabase = createClient();
      if (!supabase) {
        const url = await fileToDataUrl(file);
        return { id, url, type: isVideo ? "video" : "image" };
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
      const path = `${user.id}/${folder}/${id}.${ext}`;

      const { error } = await supabase.storage
        .from("archive-media")
        .upload(path, file, { upsert: false });

      if (error) throw error;

      const { data: signed } = await supabase.storage
        .from("archive-media")
        .createSignedUrl(path, 60 * 60 * 12);

      return {
        id,
        path,
        url: signed?.signedUrl ?? "",
        type: isVideo ? "video" : "image",
        caption: file.name.replace(/\.[^.]+$/, ""),
      };
    },
    [user]
  );

  const resetPreviewData = useCallback(() => {
    setJournals(SEED_JOURNALS);
    setMemories(SEED_MEMORIES);
    setYears(SEED_YEARS);
    setVisionItems(SEED_VISION_ITEMS);
    setRawLetters(SEED_LETTERS);
    setAboutSnapshots(SEED_ABOUT_SNAPSHOTS);
    setYearSongs(SEED_YEAR_SONGS);
    setFavorites(SEED_FAVORITES);
    setBucketList(SEED_BUCKET_LIST);
    savePreviewState({
      journals: SEED_JOURNALS,
      memories: SEED_MEMORIES,
      years: SEED_YEARS,
      visionItems: SEED_VISION_ITEMS,
      letters: SEED_LETTERS,
      aboutSnapshots: SEED_ABOUT_SNAPSHOTS,
      yearSongs: SEED_YEAR_SONGS,
      favorites: SEED_FAVORITES,
      bucketList: SEED_BUCKET_LIST,
    });
  }, []);

  const signOut = useCallback(async () => {
    document.cookie = `${PREVIEW_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    window.location.href = "/login";
  }, []);

  const value = useMemo<ArchiveContextValue>(
    () => ({
      user,
      loading,
      journals,
      memories,
      years,
      visionItems,
      letters: safeLetters,
      aboutSnapshots,
      yearSongs,
      favorites,
      bucketList,
      upsertJournal,
      deleteJournal,
      upsertMemory,
      deleteMemory,
      upsertYear,
      createYearChapter,
      upsertVisionItem,
      deleteVisionItem,
      setVisionRealized,
      createLetter,
      markLetterOpened,
      deleteLetter,
      upsertCurrentAbout,
      saveAnnualAboutSnapshot,
      addYearSong,
      deleteYearSong,
      addFavorite,
      deleteFavorite,
      addBucketItem,
      setBucketCompleted,
      deleteBucketItem,
      uploadMediaFile,
      resetPreviewData,
      signOut,
    }),
    [
      user,
      loading,
      journals,
      memories,
      years,
      visionItems,
      safeLetters,
      aboutSnapshots,
      yearSongs,
      favorites,
      bucketList,
      upsertJournal,
      deleteJournal,
      upsertMemory,
      deleteMemory,
      upsertYear,
      createYearChapter,
      upsertVisionItem,
      deleteVisionItem,
      setVisionRealized,
      createLetter,
      markLetterOpened,
      deleteLetter,
      upsertCurrentAbout,
      saveAnnualAboutSnapshot,
      addYearSong,
      deleteYearSong,
      addFavorite,
      deleteFavorite,
      addBucketItem,
      setBucketCompleted,
      deleteBucketItem,
      uploadMediaFile,
      resetPreviewData,
      signOut,
    ]
  );

  return (
    <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>
  );
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error("useArchive must be used within ArchiveProvider");
  }
  return ctx;
}
