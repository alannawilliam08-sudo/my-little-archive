"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Columns2, Compass, LayoutGrid, Plus, Sparkles } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { VisionCard } from "@/components/dream-board/VisionCard";
import { VisionFormModal } from "@/components/dream-board/VisionFormModal";
import { BucketListSection } from "@/components/dream-board/BucketListSection";
import { ModalDialog } from "@/components/ui/ModalDialog";
import type { VisionItem } from "@/types/archive";

const BASE_YEARS = [2024, 2025, 2026, 2027];

export function DreamBoardView({
  initialOpenNew = false,
}: {
  initialOpenNew?: boolean;
}) {
  const { visionItems, setVisionRealized, deleteVisionItem, loading } =
    useArchive();
  const { t } = useLanguage();

  const [activeSection, setActiveSection] = useState<"board" | "bucket">(
    "board"
  );
  const [customYears, setCustomYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(2027);
  const [compareMode, setCompareMode] = useState(false);
  const [leftCompareYear, setLeftCompareYear] = useState<number>(2026);
  const [rightCompareYear, setRightCompareYear] = useState<number>(2027);

  const [formOpen, setFormOpen] = useState(false);
  const [addYearOpen, setAddYearOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState("2028");
  const [realizingItem, setRealizingItem] = useState<VisionItem | null>(null);
  const [realizeNote, setRealizeNote] = useState("");

  useEffect(() => {
    if (initialOpenNew) {
      setFormOpen(true);
    }
  }, [initialOpenNew]);

  const availableYears = useMemo(() => {
    const set = new Set<number>([...BASE_YEARS, ...customYears]);
    for (const item of visionItems) {
      set.add(item.year);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [visionItems, customYears]);

  const itemsForSelected = useMemo(
    () => visionItems.filter((v) => v.year === selectedYear),
    [visionItems, selectedYear]
  );

  const leftItems = useMemo(
    () => visionItems.filter((v) => v.year === leftCompareYear),
    [visionItems, leftCompareYear]
  );

  const rightItems = useMemo(
    () => visionItems.filter((v) => v.year === rightCompareYear),
    [visionItems, rightCompareYear]
  );

  const handleOpenRealize = (item: VisionItem) => {
    setRealizingItem(item);
    setRealizeNote(item.realized_note ?? "");
  };

  const handleConfirmRealize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!realizingItem) return;
    await setVisionRealized(realizingItem.id, true, realizeNote.trim() || null);
    setRealizingItem(null);
    setRealizeNote("");
  };

  const handleUndoRealize = async (item: VisionItem) => {
    await setVisionRealized(item.id, false, null);
  };

  const handleDelete = async (item: VisionItem) => {
    await deleteVisionItem(item.id);
  };

  const handleAddYear = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(newYearInput, 10);
    if (Number.isNaN(parsed) || parsed < 1900 || parsed > 2150) return;
    setCustomYears((prev) => (prev.includes(parsed) ? prev : [...prev, parsed]));
    setSelectedYear(parsed);
    setAddYearOpen(false);
  };

  const formatRealizedCount = (items: VisionItem[]) => {
    const done = items.filter((i) => i.is_realized).length;
    return t.dreamBoard.realizedCount
      .replace("{done}", String(done))
      .replace("{total}", String(items.length));
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <header className="space-y-5 pb-5 border-b border-border-warm/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
              04.
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
              {t.dreamBoard.title}
            </h1>
            <p className="text-sm text-taupe-readable mt-1">
              {t.dreamBoard.subtitle}
            </p>
          </div>

          {activeSection === "board" && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCompareMode((m) => !m)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  compareMode
                    ? "bg-mocha text-cream border-mocha"
                    : "bg-polaroid border-border-warm text-mocha hover:bg-desk"
                }`}
              >
                {compareMode ? (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" />
                    {t.dreamBoard.exitCompare}
                  </>
                ) : (
                  <>
                    <Columns2 className="w-3.5 h-3.5 text-sage" />
                    {t.dreamBoard.compareYears}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.dreamBoard.addCard}
              </button>
            </div>
          )}
        </div>

        {/* Section Switcher: Annual Vision Board | Soft Bucket List */}
        <div
          role="tablist"
          aria-label="Dream Board sections"
          className="inline-flex items-center rounded-xl border border-border-warm bg-desk/80 p-1 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "board"}
            onClick={() => setActiveSection("board")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeSection === "board"
                ? "bg-cream text-mocha shadow-xs"
                : "text-taupe-readable hover:text-mocha"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-sage" />
            {t.dreamBoard.tabs.annualBoard}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "bucket"}
            onClick={() => setActiveSection("bucket")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeSection === "bucket"
                ? "bg-cream text-mocha shadow-xs"
                : "text-taupe-readable hover:text-mocha"
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-sage" />
            {t.dreamBoard.tabs.bucketList}
          </button>
        </div>

        {/* Horizontal Year Selector (hidden in Compare Mode or Bucket List) */}
        {activeSection === "board" && !compareMode && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Dream board year"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {availableYears.map((yr) => {
                const active = yr === selectedYear;
                return (
                  <button
                    key={yr}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedYear(yr)}
                    className={`shrink-0 rounded-full px-5 py-1.5 font-serif text-base font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-mocha text-cream shadow-paper"
                        : "bg-desk/85 border border-border-warm text-taupe-readable hover:text-mocha hover:bg-desk"
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  const maxYr = availableYears[availableYears.length - 1] ?? 2027;
                  setNewYearInput(String(maxYr + 1));
                  setAddYearOpen(true);
                }}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-dashed border-sage/70 bg-sage-tint/65 px-3.5 py-1.5 text-xs font-semibold text-sage-hover hover:bg-sage-tint transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.dreamBoard.addYear}
              </button>
            </div>

            {itemsForSelected.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-xs font-medium text-sage-hover">
                <Sparkles className="w-3.5 h-3.5" />
                {formatRealizedCount(itemsForSelected)}
              </span>
            )}
          </div>
        )}
      </header>

      {/* Main Content: Soft Bucket List OR Annual Pinboard / Compare Years */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-desk/60 animate-pulse" />
          ))}
        </div>
      ) : activeSection === "bucket" ? (
        <BucketListSection />
      ) : compareMode ? (
        <div className="space-y-4">
          <p className="text-xs text-taupe-readable">
            {t.dreamBoard.compareSubtitle}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {[
              {
                label: t.dreamBoard.leftYearLabel,
                year: leftCompareYear,
                setYear: setLeftCompareYear,
                items: leftItems,
              },
              {
                label: t.dreamBoard.rightYearLabel,
                year: rightCompareYear,
                setYear: setRightCompareYear,
                items: rightItems,
              },
            ].map((col, colIdx) => (
              <section
                key={colIdx}
                className="rounded-2xl border border-border-warm bg-desk/45 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-warm">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-taupe-readable">
                    <span>{col.label}</span>
                    <select
                      value={col.year}
                      onChange={(e) => col.setYear(Number(e.target.value))}
                      className="rounded-lg border border-border-warm bg-cream px-2.5 py-1 font-serif text-base font-semibold text-mocha focus:border-sage focus:outline-none"
                    >
                      {availableYears.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="rounded-full bg-sage-tint px-2.5 py-0.5 text-[11px] font-medium text-sage-hover">
                    {formatRealizedCount(col.items)}
                  </span>
                </div>

                {col.items.length === 0 ? (
                  <p className="py-10 text-center text-xs text-taupe-readable">
                    {t.dreamBoard.emptyTitle}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {col.items.map((item, idx) => (
                      <VisionCard
                        key={item.id}
                        item={item}
                        index={idx}
                        compact
                        onRequestRealize={handleOpenRealize}
                        onUndoRealize={handleUndoRealize}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      ) : itemsForSelected.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/70 p-12 text-center">
          <h2 className="font-serif text-xl font-semibold text-mocha">
            {t.dreamBoard.emptyTitle}
          </h2>
          <p className="text-sm text-taupe-readable mt-1.5 max-w-md mx-auto">
            {t.dreamBoard.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-cream hover:bg-sage-hover transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.dreamBoard.addCard}
          </button>
        </div>
      ) : (
        /* Scrapbook Pinboard Masonry Grid */
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {itemsForSelected.map((item, idx) => (
            <VisionCard
              key={item.id}
              item={item}
              index={idx}
              onRequestRealize={handleOpenRealize}
              onUndoRealize={handleUndoRealize}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Pin New Vision Card Modal */}
      <VisionFormModal
        open={formOpen}
        year={selectedYear}
        onClose={() => setFormOpen(false)}
      />

      {/* Mark as Realized — Stamp & Reflection Modal */}
      <ModalDialog
        open={Boolean(realizingItem)}
        onClose={() => setRealizingItem(null)}
        title={t.dreamBoard.realizeModal.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmRealize} className="space-y-4">
          <p className="text-xs text-taupe-readable leading-relaxed">
            {t.dreamBoard.realizeModal.subtitle}
          </p>
          <div>
            <label
              htmlFor="realize-note"
              className="block text-xs font-medium text-taupe-readable mb-1.5"
            >
              {t.dreamBoard.realizeModal.noteLabel}
            </label>
            <textarea
              id="realize-note"
              rows={3}
              autoFocus
              value={realizeNote}
              onChange={(e) => setRealizeNote(e.target.value)}
              placeholder={t.dreamBoard.realizeModal.notePlaceholder}
              className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setRealizingItem(null)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.dreamBoard.realizeModal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.dreamBoard.realizeModal.confirm}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Add Vision Year Modal */}
      <ModalDialog
        open={addYearOpen}
        onClose={() => setAddYearOpen(false)}
        title={t.dreamBoard.addYearModalTitle}
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleAddYear} className="space-y-4">
          <div>
            <label
              htmlFor="new-vision-year"
              className="block text-xs font-medium text-taupe-readable mb-1.5"
            >
              {t.years.addYearLabel}
            </label>
            <input
              id="new-vision-year"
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
              {t.dreamBoard.modal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sage px-4 py-2 text-xs font-medium text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.dreamBoard.addYear}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
