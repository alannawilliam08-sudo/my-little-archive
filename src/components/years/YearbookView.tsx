"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookMarked,
  Check,
  Compass,
  Feather,
  Heart,
  ImagePlus,
  Images,
  Loader2,
  Mountain,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { MemoryFlipModal } from "@/components/memories/MemoryFlipModal";
import { MusicOfYearSection } from "@/components/years/MusicOfYearSection";
import { YearInReviewModal } from "@/components/years/YearInReviewModal";
import type { MemoryItem, MemoryPhoto, YearEntry } from "@/types/archive";

export function YearbookView({
  initialYear,
}: {
  initialYear?: number;
}) {
  const {
    years,
    memories,
    upsertYear,
    createYearChapter,
    uploadMediaFile,
    loading,
  } = useArchive();
  const { t, formatDate } = useI18n();

  const sortedYears = useMemo(
    () => [...years].sort((a, b) => a.year - b.year),
    [years]
  );

  const requestedYear = initialYear ?? 0;
  const [selectedYearNum, setSelectedYearNum] = useState<number>(() => {
    if (requestedYear && !Number.isNaN(requestedYear)) return requestedYear;
    return 2026;
  });

  // Ensure selectedYearNum matches an existing chapter once loaded
  useEffect(() => {
    if (sortedYears.length === 0) return;
    if (requestedYear && sortedYears.some((y) => y.year === requestedYear)) {
      setSelectedYearNum(requestedYear);
      return;
    }
    if (!sortedYears.some((y) => y.year === selectedYearNum)) {
      setSelectedYearNum(sortedYears[sortedYears.length - 1].year);
    }
  }, [sortedYears, requestedYear, selectedYearNum]);

  const currentYear = useMemo(
    () => sortedYears.find((y) => y.year === selectedYearNum) ?? sortedYears[sortedYears.length - 1] ?? null,
    [sortedYears, selectedYearNum]
  );

  // Local editable draft synced with selected year
  const [draft, setDraft] = useState<YearEntry | null>(currentYear);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("saved");
  const [newPerson, setNewPerson] = useState("");
  const [addYearOpen, setAddYearOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState("2027");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [inspectMemory, setInspectMemory] = useState<MemoryItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirtyRef = useRef(false);

  // Sync draft when switching years
  useEffect(() => {
    if (currentYear) {
      dirtyRef.current = false;
      setDraft(currentYear);
      setSaveState("saved");
    }
  }, [currentYear?.id, currentYear?.year]);

  // Debounced auto-save for inline edits
  useEffect(() => {
    if (!draft || !dirtyRef.current) return;
    setSaveState("saving");
    const timer = setTimeout(async () => {
      dirtyRef.current = false;
      await upsertYear(draft);
      setSaveState("saved");
    }, 850);

    return () => clearTimeout(timer);
  }, [draft, upsertYear]);

  const updateDraft = (updater: (prev: YearEntry) => YearEntry) => {
    setDraft((prev) => {
      if (!prev) return prev;
      dirtyRef.current = true;
      return updater(prev);
    });
  };

  const handleThreeWordChange = (index: 0 | 1 | 2, value: string) => {
    updateDraft((prev) => {
      const nextWords: [string, string, string] = [...prev.three_words];
      nextWords[index] = value;
      return { ...prev, three_words: nextWords };
    });
  };

  const handleReflectionChange = (
    field: keyof YearEntry["reflections"],
    value: string
  ) => {
    updateDraft((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [field]: value,
      },
    }));
  };

  const handleAddPerson = () => {
    const cleaned = newPerson.trim();
    if (!cleaned || !draft) return;
    if (!draft.people_who_mattered.includes(cleaned)) {
      updateDraft((prev) => ({
        ...prev,
        people_who_mattered: [...prev.people_who_mattered, cleaned],
      }));
    }
    setNewPerson("");
  };

  const handleRemovePerson = (name: string) => {
    updateDraft((prev) => ({
      ...prev,
      people_who_mattered: prev.people_who_mattered.filter((p) => p !== name),
    }));
  };

  const handleToggleCuratedMemory = (memoryId: string) => {
    updateDraft((prev) => {
      const exists = prev.curated_memory_ids.includes(memoryId);
      return {
        ...prev,
        curated_memory_ids: exists
          ? prev.curated_memory_ids.filter((id) => id !== memoryId)
          : [...prev.curated_memory_ids, memoryId],
      };
    });
  };

  const handleUploadDirectPhotos = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !draft) return;

    setUploadingPhoto(true);
    try {
      const uploaded: MemoryPhoto[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadMediaFile(file, "years");
        uploaded.push({
          id: res.id,
          path: res.path,
          url: res.url,
          caption: res.caption,
        });
      }
      updateDraft((prev) => ({
        ...prev,
        direct_photos: [...prev.direct_photos, ...uploaded],
      }));
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleRemoveDirectPhoto = (photoId: string) => {
    updateDraft((prev) => ({
      ...prev,
      direct_photos: prev.direct_photos.filter((p) => p.id !== photoId),
    }));
  };

  const handleCreateYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(newYearInput, 10);
    if (Number.isNaN(parsed) || parsed < 1900 || parsed > 2150) return;
    const created = await createYearChapter(parsed);
    setSelectedYearNum(created.year);
    setAddYearOpen(false);
  };

  const curatedMemories = useMemo(() => {
    if (!draft) return [];
    return draft.curated_memory_ids
      .map((id) => memories.find((m) => m.id === id))
      .filter((m): m is MemoryItem => Boolean(m));
  }, [draft, memories]);

  if (loading || !draft) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-72 rounded-xl bg-desk/60 animate-pulse" />
        <div className="h-44 rounded-2xl bg-desk/60 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-52 rounded-2xl bg-desk/60 animate-pulse" />
          <div className="h-52 rounded-2xl bg-desk/60 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Top Header + Year Selector Bar */}
      <header className="space-y-5 pb-5 border-b border-border-warm/80">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
              03.
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
              {t.years.title}
            </h1>
            <p className="text-sm text-taupe-readable mt-1">
              {t.years.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-xs text-taupe-readable"
            >
              {saveState === "saving" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sage" />
                  <span>{t.years.savingNotice}</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 text-sage" />
                  <span>{t.years.savedNotice}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-mocha px-4 py-2 text-xs font-semibold text-cream hover:bg-[#3A3129] transition-colors shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-sage-tint" />
              {t.years.review.button}
            </button>
          </div>
        </div>

        {/* Horizontal Year Switcher Bar */}
        <div
          role="tablist"
          aria-label="Select year chapter"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {sortedYears.map((yr) => {
            const active = yr.year === draft.year;
            return (
              <button
                key={yr.year}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedYearNum(yr.year)}
                className={`shrink-0 rounded-full px-5 py-2 font-serif text-base font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-mocha text-cream shadow-paper"
                    : "bg-desk/85 border border-border-warm text-taupe-readable hover:text-mocha hover:bg-desk"
                }`}
              >
                {yr.year}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              const maxYear = sortedYears[sortedYears.length - 1]?.year ?? 2026;
              setNewYearInput(String(maxYear + 1));
              setAddYearOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-dashed border-sage/70 bg-sage-tint/65 px-4 py-2 text-xs font-semibold text-sage-hover hover:bg-sage-tint transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.years.addYear}
          </button>
        </div>
      </header>

      {/* EDITORIAL BENTO LAYOUT (Asymmetric 12-col grid on desktop, single-col stack on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* 1. YEAR HEADER + YEAR IN THREE WORDS (Full Width) */}
        <section className="lg:col-span-12 relative rounded-2xl border border-border-warm bg-sage-tint/70 p-6 sm:p-8 shadow-paper overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sage-hover">
                {t.years.chapterLabel}
              </span>
              <h2 className="font-serif text-6xl sm:text-7xl font-semibold text-mocha tracking-tight leading-none mt-1">
                {draft.year}
              </h2>
            </div>

            {/* Year in Three Words — 3 Interactive Editable Pill Cards */}
            <div className="flex-1 md:max-w-xl">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-hover">
                  <Sparkles className="w-3.5 h-3.5" />
                  {t.years.threeWordsTitle}
                </span>
                <span className="text-[11px] text-taupe-readable">
                  {t.years.threeWordsHint}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {([0, 1, 2] as const).map((idx) => (
                  <div
                    key={idx}
                    className="rounded-full border border-border-warm bg-cream/95 px-4 py-2.5 shadow-xs focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/20 transition-all"
                  >
                    <input
                      type="text"
                      value={draft.three_words[idx]}
                      onChange={(e) => handleThreeWordChange(idx, e.target.value)}
                      placeholder={t.years.wordPlaceholder}
                      aria-label={`Word ${idx + 1} for ${draft.year}`}
                      className="w-full bg-transparent text-center font-serif text-base font-medium text-mocha placeholder:text-taupe/60 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2A. BIGGEST ACHIEVEMENTS (7 cols) */}
        <section className="lg:col-span-7 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-6 shadow-paper flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-sage shrink-0" />
            <h3 className="font-serif text-lg font-semibold text-mocha">
              {t.years.sections.biggest_achievements.title}
            </h3>
          </div>
          <textarea
            value={draft.reflections.biggest_achievements}
            onChange={(e) =>
              handleReflectionChange("biggest_achievements", e.target.value)
            }
            placeholder={t.years.sections.biggest_achievements.placeholder}
            rows={4}
            className="textarea-auto flex-1 w-full bg-transparent text-sm text-mocha leading-[1.8] placeholder:text-taupe/65 focus:outline-none"
          />
        </section>

        {/* 2B. BEST MEMORIES (5 cols) */}
        <section className="lg:col-span-5 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-6 shadow-paper flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-4 h-4 text-sage shrink-0" />
            <h3 className="font-serif text-lg font-semibold text-mocha">
              {t.years.sections.best_memories.title}
            </h3>
          </div>
          <textarea
            value={draft.reflections.best_memories}
            onChange={(e) =>
              handleReflectionChange("best_memories", e.target.value)
            }
            placeholder={t.years.sections.best_memories.placeholder}
            rows={4}
            className="textarea-auto flex-1 w-full bg-transparent text-sm text-mocha leading-[1.8] placeholder:text-taupe/65 focus:outline-none"
          />
        </section>

        {/* 2C. HARDEST CHALLENGES (5 cols) */}
        <section className="lg:col-span-5 rounded-2xl border border-border-warm bg-desk/55 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Mountain className="w-4 h-4 text-taupe-readable shrink-0" />
            <h3 className="font-serif text-lg font-semibold text-mocha">
              {t.years.sections.hardest_challenges.title}
            </h3>
          </div>
          <textarea
            value={draft.reflections.hardest_challenges}
            onChange={(e) =>
              handleReflectionChange("hardest_challenges", e.target.value)
            }
            placeholder={t.years.sections.hardest_challenges.placeholder}
            rows={4}
            className="textarea-auto flex-1 w-full bg-transparent text-sm text-mocha leading-[1.8] placeholder:text-taupe/65 focus:outline-none"
          />
        </section>

        {/* 2D. HOW I CHANGED (7 cols) */}
        <section className="lg:col-span-7 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-6 shadow-paper flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-4 h-4 text-sage shrink-0" />
            <h3 className="font-serif text-lg font-semibold text-mocha">
              {t.years.sections.how_i_changed.title}
            </h3>
          </div>
          <textarea
            value={draft.reflections.how_i_changed}
            onChange={(e) =>
              handleReflectionChange("how_i_changed", e.target.value)
            }
            placeholder={t.years.sections.how_i_changed.placeholder}
            rows={4}
            className="textarea-auto flex-1 w-full bg-transparent text-sm text-mocha leading-[1.8] placeholder:text-taupe/65 focus:outline-none"
          />
        </section>

        {/* 2E. PEOPLE WHO MATTERED (5 cols — Warm Name Tags) */}
        <section className="lg:col-span-5 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-6 shadow-paper flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-sage shrink-0" />
              <h3 className="font-serif text-lg font-semibold text-mocha">
                {t.years.sections.people_who_mattered.title}
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {draft.people_who_mattered.map((person) => (
                <span
                  key={person}
                  className="inline-flex items-center gap-1.5 rounded-full bg-desk border border-border-warm px-3.5 py-1.5 text-xs font-medium text-mocha shadow-2xs"
                >
                  <span>{person}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePerson(person)}
                    aria-label={`Remove ${person}`}
                    className="text-taupe-readable hover:text-mocha transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-border-warm/70">
            <input
              type="text"
              value={newPerson}
              onChange={(e) => setNewPerson(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddPerson();
                }
              }}
              placeholder={t.years.sections.people_who_mattered.placeholder}
              className="flex-1 rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-xs text-mocha placeholder:text-taupe/70 focus:border-sage focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddPerson}
              aria-label="Add person"
              className="rounded-xl bg-sage px-3 py-1.5 text-xs font-medium text-cream hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* 2F. LESSONS LEARNED (7 cols — Lined Notepad Card) */}
        <section className="lg:col-span-7 rounded-2xl border border-border-warm bg-polaroid shadow-paper overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-border-warm/80 bg-cream/85 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-sage shrink-0" />
            <h3 className="font-serif text-lg font-semibold text-mocha">
              {t.years.sections.lessons_learned.title}
            </h3>
          </div>
          <div className="relative flex-1 lined-notepad px-6 py-2">
            <div
              aria-hidden="true"
              className="absolute left-5 top-0 bottom-0 w-px bg-sage/25 pointer-events-none"
            />
            <textarea
              value={draft.reflections.lessons_learned}
              onChange={(e) =>
                handleReflectionChange("lessons_learned", e.target.value)
              }
              placeholder={t.years.sections.lessons_learned.placeholder}
              rows={5}
              className="textarea-auto w-full pl-3 bg-transparent text-sm text-mocha leading-[32px] placeholder:text-taupe/65 focus:outline-none"
            />
          </div>
        </section>

        {/* 3. LETTER TO MY PAST SELF (Full-Width Stationery Card with Thin Mocha Border) */}
        <section className="lg:col-span-12 rounded-2xl border border-mocha/35 bg-polaroid p-2 shadow-paper">
          <div className="rounded-xl border border-border-warm/90 bg-cream/70 p-6 sm:p-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border-warm/80">
              <div className="flex items-center gap-2.5">
                <Feather className="w-4 h-4 text-sage" />
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-mocha">
                  {t.years.letter.title}
                </h3>
              </div>
              <span className="font-handwriting text-lg text-taupe-readable">
                {draft.year}
              </span>
            </div>

            <p className="font-serif italic text-base text-taupe-readable">
              {t.years.letter.salutation}
            </p>

            <textarea
              value={draft.letter_to_past_self}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  letter_to_past_self: e.target.value,
                }))
              }
              placeholder={t.years.letter.placeholder}
              rows={6}
              className="textarea-auto w-full bg-transparent text-[15px] text-mocha leading-[1.95] placeholder:text-taupe/60 focus:outline-none"
            />
          </div>
        </section>

        {/* 4. PHOTOS OF THE YEAR (Curated Gallery Strip) */}
        <section className="lg:col-span-12 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-7 shadow-paper space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-mocha">
                {t.years.photos.title}
              </h3>
              <p className="text-xs text-taupe-readable mt-0.5">
                {t.years.photos.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
              >
                <Images className="w-3.5 h-3.5 text-sage" />
                {t.years.photos.pickFromMemories}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadDirectPhotos}
                className="sr-only"
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-medium text-cream hover:bg-sage-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="w-3.5 h-3.5" />
                )}
                {t.years.photos.uploadPhoto}
              </button>
            </div>
          </div>

          {curatedMemories.length === 0 && draft.direct_photos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-warm bg-cream/60 py-10 px-4 text-center">
              <p className="text-sm text-taupe-readable">
                {t.years.photos.empty}
              </p>
            </div>
          ) : (
            <div className="flex items-stretch gap-4 overflow-x-auto pb-2 pt-2 -mx-1 px-1">
              {curatedMemories.map((memory) => {
                const cover =
                  memory.photos[0]?.url || "/demo-memories/dalat-morning.svg";
                return (
                  <div
                    key={memory.id}
                    className="relative shrink-0 w-44 sm:w-48 bg-cream border border-border-warm rounded-sm p-2 pb-3 shadow-paper group"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleCuratedMemory(memory.id)}
                      aria-label={`Remove ${memory.caption}`}
                      className="absolute top-3 right-3 z-10 p-1 rounded-full bg-mocha/75 text-cream opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectMemory(memory)}
                      className="w-full text-left cursor-pointer"
                    >
                      <div className="aspect-square rounded-[2px] overflow-hidden bg-desk">
                        <img
                          src={cover}
                          alt={memory.caption}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-handwriting text-base text-mocha mt-2 truncate">
                        {memory.caption}
                      </p>
                      <p className="text-[10px] text-taupe-readable">
                        {formatDate(memory.memory_date, "short")}
                      </p>
                    </button>
                  </div>
                );
              })}

              {draft.direct_photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative shrink-0 w-44 sm:w-48 bg-cream border border-border-warm rounded-sm p-2 pb-3 shadow-paper group"
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveDirectPhoto(photo.id)}
                    aria-label="Remove uploaded photo"
                    className="absolute top-3 right-3 z-10 p-1 rounded-full bg-mocha/75 text-cream opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="aspect-square rounded-[2px] overflow-hidden bg-desk">
                    <img
                      src={photo.url}
                      alt={photo.caption || `Photo from ${draft.year}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-handwriting text-base text-mocha mt-2 truncate">
                    {photo.caption || `${draft.year}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. MUSIC OF MY YEAR (Phase 3 Soundtrack Block) */}
        <MusicOfYearSection year={draft.year} />
      </div>

      {/* Phase 3: Year in Review Interactive Editorial Booklet */}
      <YearInReviewModal
        open={reviewOpen}
        yearEntry={draft}
        onClose={() => setReviewOpen(false)}
      />

      {/* Add Year Modal */}
      <ModalDialog
        open={addYearOpen}
        onClose={() => setAddYearOpen(false)}
        title={t.years.addYearModalTitle}
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleCreateYear} className="space-y-4">
          <div>
            <label
              htmlFor="new-year-input"
              className="block text-xs font-medium text-taupe-readable mb-1.5"
            >
              {t.years.addYearLabel}
            </label>
            <input
              id="new-year-input"
              type="number"
              min={1900}
              max={2150}
              required
              autoFocus
              value={newYearInput}
              onChange={(e) => setNewYearInput(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 font-serif text-2xl font-semibold text-mocha focus:border-sage focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddYearOpen(false)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.memories.modal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sage px-4 py-2 text-xs font-medium text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.years.addYearSubmit}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Pick Favorite Photos from Memories Modal */}
      <ModalDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t.years.photos.pickerTitle}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4">
          <p className="text-xs text-taupe-readable">
            {t.years.photos.pickerSubtitle}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {memories.map((memory) => {
              const selected = draft.curated_memory_ids.includes(memory.id);
              const cover =
                memory.photos[0]?.url || "/demo-memories/dalat-morning.svg";
              return (
                <button
                  key={memory.id}
                  type="button"
                  onClick={() => handleToggleCuratedMemory(memory.id)}
                  aria-pressed={selected}
                  className={`relative rounded-xl border p-2 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-sage bg-sage-tint/70 ring-2 ring-sage/35"
                      : "border-border-warm bg-polaroid hover:border-sage/50"
                  }`}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-desk relative">
                    <img
                      src={cover}
                      alt={memory.caption}
                      className="w-full h-full object-cover"
                    />
                    {selected && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-sage text-cream flex items-center justify-center shadow-xs">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="font-handwriting text-base text-mocha mt-1.5 truncate">
                    {memory.caption}
                  </p>
                  <p className="text-[10px] text-taupe-readable">
                    {formatDate(memory.memory_date, "short")}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="rounded-xl bg-sage px-4 py-2 text-xs font-medium text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.years.photos.pickerDone}
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Inspect Curated Memory via 3D Flip Modal */}
      <MemoryFlipModal
        memory={inspectMemory}
        open={Boolean(inspectMemory)}
        onClose={() => setInspectMemory(null)}
      />
    </div>
  );
}
