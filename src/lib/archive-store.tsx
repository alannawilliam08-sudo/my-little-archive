"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  ArchiveUser,
  JournalEntry,
  MediaAttachment,
  MemoryItem,
  MemoryPhoto,
  YearEntry,
} from "@/types/archive";
import { SEED_JOURNALS, SEED_MEMORIES, SEED_YEARS } from "@/lib/seed-data";
import { createClient } from "@/lib/supabase/client";
import { PREVIEW_COOKIE_NAME } from "@/lib/supabase/config";

const STORAGE_KEY = "mla_preview_archive_v1";

interface PersistedPreviewState {
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
}

interface ArchiveContextValue {
  user: ArchiveUser | null;
  loading: boolean;
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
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
  // Media upload
  uploadMediaFile: (
    file: File,
    folder: "journals" | "memories" | "years"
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

function readPreviewState(): PersistedPreviewState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedPreviewState>;
      return {
        journals: Array.isArray(parsed.journals) ? parsed.journals : SEED_JOURNALS,
        memories: Array.isArray(parsed.memories) ? parsed.memories : SEED_MEMORIES,
        years: Array.isArray(parsed.years) ? parsed.years : SEED_YEARS,
      };
    }
  } catch {
    // Fallback to seed data
  }
  return {
    journals: SEED_JOURNALS,
    memories: SEED_MEMORIES,
    years: SEED_YEARS,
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

  // Load initial archive data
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
        setLoading(false);
        return;
      }

      const supabase = createClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [jRes, mRes, yRes] = await Promise.all([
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
      ]);

      if (!active) return;

      const rawJournals = (jRes.data ?? []) as JournalEntry[];
      const rawMemories = (mRes.data ?? []) as MemoryItem[];
      const rawYears = (yRes.data ?? []) as YearEntry[];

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

      if (!active) return;
      setJournals(hydratedJournals);
      setMemories(hydratedMemories);
      setYears(hydratedYears);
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
      savePreviewState({ journals, memories, years });
    }
  }, [journals, memories, years, loading, user]);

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

  const uploadMediaFile = useCallback(
    async (
      file: File,
      folder: "journals" | "memories" | "years"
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
    savePreviewState({
      journals: SEED_JOURNALS,
      memories: SEED_MEMORIES,
      years: SEED_YEARS,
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
      upsertJournal,
      deleteJournal,
      upsertMemory,
      deleteMemory,
      upsertYear,
      createYearChapter,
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
      upsertJournal,
      deleteJournal,
      upsertMemory,
      deleteMemory,
      upsertYear,
      createYearChapter,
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
