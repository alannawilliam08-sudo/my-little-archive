"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  BookOpen,
  Camera,
  Check,
  Compass,
  Feather,
  Heart,
  Loader2,
  Scale,
  Sparkles,
} from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { FavoritesShelf } from "@/components/about/FavoritesShelf";
import type { AboutSnapshot } from "@/types/archive";

type AboutFieldKey =
  | "personality_values"
  | "interests_hobbies"
  | "beliefs"
  | "want_to_learn"
  | "strengths_weaknesses"
  | "changing_perspectives";

export function AboutMeView() {
  const {
    aboutSnapshots,
    upsertCurrentAbout,
    saveAnnualAboutSnapshot,
    loading,
  } = useArchive();
  const { t } = useLanguage();

  // null = Current active profile, number = frozen historical year snapshot
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [snapshotYearInput, setSnapshotYearInput] = useState(() =>
    String(new Date().getFullYear())
  );
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "saved"
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentProfile = useMemo<AboutSnapshot>(() => {
    const found = aboutSnapshots.find((s) => s.year === null);
    if (found) return found;
    return {
      id: "abt-current",
      year: null,
      personality_values: "",
      interests_hobbies: "",
      beliefs: "",
      want_to_learn: "",
      strengths_weaknesses: "",
      changing_perspectives: "",
      updated_at: new Date().toISOString(),
    };
  }, [aboutSnapshots]);

  const historicalSnapshots = useMemo(
    () =>
      aboutSnapshots
        .filter((s): s is AboutSnapshot & { year: number } => s.year !== null)
        .sort((a, b) => b.year - a.year),
    [aboutSnapshots]
  );

  const [draft, setDraft] = useState<AboutSnapshot>(currentProfile);
  const dirtyRef = useRef(false);

  // Sync draft when initial data loads or resets
  useEffect(() => {
    if (!dirtyRef.current) {
      setDraft(currentProfile);
    }
  }, [currentProfile]);

  // Debounced auto-save for Current active profile
  useEffect(() => {
    if (!dirtyRef.current) return;
    setSaveState("saving");
    const timer = setTimeout(async () => {
      dirtyRef.current = false;
      await upsertCurrentAbout({
        id: draft.id,
        personality_values: draft.personality_values,
        interests_hobbies: draft.interests_hobbies,
        beliefs: draft.beliefs,
        want_to_learn: draft.want_to_learn,
        strengths_weaknesses: draft.strengths_weaknesses,
        changing_perspectives: draft.changing_perspectives,
      });
      setSaveState("saved");
    }, 850);

    return () => clearTimeout(timer);
  }, [draft, upsertCurrentAbout]);

  const activeSnapshot =
    selectedYear === null
      ? draft
      : historicalSnapshots.find((s) => s.year === selectedYear) ?? draft;

  const isReadOnly = selectedYear !== null;

  const handleFieldChange = (field: AboutFieldKey, value: string) => {
    if (isReadOnly) return;
    dirtyRef.current = true;
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFreezeSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    const yr = parseInt(snapshotYearInput, 10);
    if (Number.isNaN(yr) || yr < 1900 || yr > 2150) return;

    // Flush any unsaved edits before freezing
    if (dirtyRef.current) {
      dirtyRef.current = false;
      await upsertCurrentAbout({
        id: draft.id,
        personality_values: draft.personality_values,
        interests_hobbies: draft.interests_hobbies,
        beliefs: draft.beliefs,
        want_to_learn: draft.want_to_learn,
        strengths_weaknesses: draft.strengths_weaknesses,
        changing_perspectives: draft.changing_perspectives,
      });
    }

    await saveAnnualAboutSnapshot(yr);
    setSnapshotModalOpen(false);
    setSelectedYear(yr);
    setToastMsg(t.about.snapshotSavedToast.replace("{year}", String(yr)));
    setTimeout(() => setToastMsg(null), 3500);
  };

  const cards: Array<{
    key: AboutFieldKey;
    icon: React.ComponentType<{ className?: string }>;
    colSpan: string;
    surfaceClass: string;
  }> = [
    {
      key: "personality_values",
      icon: Feather,
      colSpan: "lg:col-span-7",
      surfaceClass: "bg-polaroid border-border-warm",
    },
    {
      key: "interests_hobbies",
      icon: Heart,
      colSpan: "lg:col-span-5",
      surfaceClass: "bg-polaroid border-border-warm",
    },
    {
      key: "beliefs",
      icon: Sparkles,
      colSpan: "lg:col-span-5",
      surfaceClass: "bg-sage-tint/70 border-sage/30",
    },
    {
      key: "want_to_learn",
      icon: BookOpen,
      colSpan: "lg:col-span-7",
      surfaceClass: "bg-polaroid border-border-warm",
    },
    {
      key: "strengths_weaknesses",
      icon: Scale,
      colSpan: "lg:col-span-6",
      surfaceClass: "bg-desk/55 border-border-warm",
    },
    {
      key: "changing_perspectives",
      icon: Compass,
      colSpan: "lg:col-span-6",
      surfaceClass: "bg-polaroid border-border-warm",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header & Year Snapshot Switcher */}
      <header className="space-y-5 pb-5 border-b border-border-warm/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
              06.
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
              {t.about.title}
            </h1>
            <p className="text-sm text-taupe-readable mt-1">
              {t.about.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!isReadOnly && (
              <div
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs text-taupe-readable"
              >
                {saveState === "saving" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-sage" />
                    <span>{t.about.savingNotice}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 text-sage" />
                    <span>{t.about.savedNotice}</span>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSnapshotYearInput(String(new Date().getFullYear()));
                setSnapshotModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors shadow-xs cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              {t.about.saveSnapshot}
            </button>
          </div>
        </div>

        {/* Time-Travel Snapshot Switcher: Current | 2026 | 2025 ... */}
        <div
          role="tablist"
          aria-label="About Me snapshots"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedYear === null}
            onClick={() => setSelectedYear(null)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              selectedYear === null
                ? "bg-mocha text-cream shadow-paper"
                : "bg-polaroid border border-border-warm text-mocha hover:bg-desk"
            }`}
          >
            {t.about.currentTab}
          </button>

          {historicalSnapshots.map((snap) => {
            const active = selectedYear === snap.year;
            return (
              <button
                key={snap.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedYear(snap.year)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-mocha text-cream shadow-paper"
                    : "bg-polaroid border border-border-warm text-mocha hover:bg-desk"
                }`}
              >
                <Archive
                  className={`w-3 h-3 ${active ? "text-sage-tint" : "text-sage"}`}
                />
                <span>
                  {t.about.snapshotLabel.replace("{year}", String(snap.year))}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="rounded-xl bg-sage-tint border border-sage/35 px-4 py-2.5 text-xs font-medium text-mocha flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-sage shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Historical Time-Travel Banner */}
      {isReadOnly && selectedYear !== null && (
        <div className="rounded-2xl bg-desk/75 border border-border-warm px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-mocha">
            <Archive className="w-4 h-4 text-sage shrink-0" />
            <span>
              {t.about.historicalBanner.replace(
                "{year}",
                String(selectedYear)
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedYear(null)}
            className="text-xs font-semibold text-sage-hover hover:underline cursor-pointer"
          >
            {t.about.backToCurrent} →
          </button>
        </div>
      )}

      {/* 6 Core Self-Reflection Cards — Editable Asymmetric Bento Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="lg:col-span-6 h-48 rounded-2xl bg-desk/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {cards.map((card) => {
            const Icon = card.icon;
            const copy = t.about.cards[card.key];
            const value = activeSnapshot[card.key];

            return (
              <section
                key={card.key}
                className={`${card.colSpan} rounded-2xl border ${card.surfaceClass} p-5 sm:p-6 shadow-paper flex flex-col`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-sage shrink-0" />
                  <h2 className="font-serif text-lg font-semibold text-mocha">
                    {copy.title}
                  </h2>
                </div>

                {isReadOnly ? (
                  <p className="text-sm text-mocha leading-[1.85] whitespace-pre-line flex-1">
                    {value || "—"}
                  </p>
                ) : (
                  <textarea
                    value={value}
                    onChange={(e) => handleFieldChange(card.key, e.target.value)}
                    placeholder={copy.placeholder}
                    rows={4}
                    aria-label={copy.title}
                    className="textarea-auto flex-1 w-full bg-transparent text-sm text-mocha leading-[1.85] placeholder:text-taupe/65 focus:outline-none"
                  />
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Phase 3: Curated Favorites Shelf (Books, Movies & Shows, Quotes) */}
      {!loading && <FavoritesShelf />}

      {/* Freeze Annual Snapshot Modal */}
      <ModalDialog
        open={snapshotModalOpen}
        onClose={() => setSnapshotModalOpen(false)}
        title={t.about.snapshotModal.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleFreezeSnapshot} className="space-y-4">
          <p className="text-xs text-taupe-readable leading-relaxed">
            {t.about.snapshotModal.subtitle}
          </p>
          <div>
            <label
              htmlFor="snapshot-year-input"
              className="block text-xs font-medium text-taupe-readable mb-1.5"
            >
              {t.about.snapshotModal.yearLabel}
            </label>
            <input
              id="snapshot-year-input"
              type="number"
              min={1900}
              max={2150}
              required
              autoFocus
              value={snapshotYearInput}
              onChange={(e) => setSnapshotYearInput(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 font-serif text-2xl font-semibold text-mocha focus:border-sage focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSnapshotModalOpen(false)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.about.snapshotModal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.about.snapshotModal.confirm}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
