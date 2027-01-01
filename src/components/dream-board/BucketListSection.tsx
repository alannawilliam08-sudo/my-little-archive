"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Compass,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { getLocalTodayIso, type BucketListItem } from "@/types/archive";

export function BucketListSection() {
  const { bucketList, addBucketItem, setBucketCompleted, deleteBucketItem } =
    useArchive();
  const { t, formatDate } = useLanguage();

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [saving, setSaving] = useState(false);

  const [completingItem, setCompletingItem] = useState<BucketListItem | null>(
    null
  );
  const [completedDate, setCompletedDate] = useState(getLocalTodayIso());
  const [memoryNote, setMemoryNote] = useState("");

  const completedCount = bucketList.filter((b) => b.is_completed).length;

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addBucketItem({
        title: title.trim(),
        category: category.trim() || null,
      });
      setTitle("");
      setCategory("");
      setAddOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenComplete = (item: BucketListItem) => {
    setCompletingItem(item);
    setCompletedDate(item.completed_date || getLocalTodayIso());
    setMemoryNote(item.memory_note || "");
  };

  const handleConfirmComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingItem) return;
    await setBucketCompleted(
      completingItem.id,
      true,
      completedDate || getLocalTodayIso(),
      memoryNote.trim() || null
    );
    setCompletingItem(null);
    setMemoryNote("");
  };

  return (
    <div className="space-y-6">
      {/* Sub-header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm text-taupe-readable">
            {t.dreamBoard.bucketList.subtitle}
          </p>
          {bucketList.length > 0 && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-xs font-medium text-sage-hover">
              <Compass className="w-3.5 h-3.5" />
              {t.dreamBoard.bucketList.completedCount
                .replace("{done}", String(completedCount))
                .replace("{total}", String(bucketList.length))}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-4 py-2.5 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t.dreamBoard.bucketList.addExperience}
        </button>
      </div>

      {/* Bucket List Cards */}
      {bucketList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/70 p-12 text-center">
          <h2 className="font-serif text-xl font-semibold text-mocha">
            {t.dreamBoard.bucketList.emptyTitle}
          </h2>
          <p className="text-sm text-taupe-readable mt-1.5 max-w-md mx-auto">
            {t.dreamBoard.bucketList.emptySubtitle}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {bucketList.map((item) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative rounded-2xl border p-5 shadow-paper flex flex-col justify-between ${
                item.is_completed
                  ? "bg-sage-tint/45 border-sage/35"
                  : "bg-polaroid border-border-warm"
              }`}
            >
              {item.is_completed && (
                <div
                  aria-label={t.dreamBoard.bucketList.experiencedStamp}
                  className="realized-ink-stamp absolute top-3.5 right-3.5 rounded-md px-2.5 py-1 text-[10px] font-bold pointer-events-none select-none"
                >
                  {t.dreamBoard.bucketList.experiencedStamp}
                </div>
              )}

              <div>
                {item.category && (
                  <span className="inline-block rounded-full bg-desk border border-border-warm/80 px-2.5 py-0.5 text-[10.5px] font-medium text-taupe-readable mb-2.5">
                    {item.category}
                  </span>
                )}

                <h3 className="font-serif text-lg font-semibold text-mocha leading-snug pr-20">
                  {item.title}
                </h3>

                {item.is_completed && (
                  <div className="mt-3 rounded-xl bg-cream/90 border border-sage/25 px-3.5 py-2.5 space-y-1">
                    {item.completed_date && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-sage-hover">
                        <Calendar className="w-3 h-3" />
                        {formatDate(item.completed_date, "medium")}
                      </p>
                    )}
                    {item.memory_note && (
                      <p className="text-xs text-mocha leading-relaxed">
                        {item.memory_note}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 mt-4 border-t border-border-warm/70 flex items-center justify-between gap-2">
                {item.is_completed ? (
                  <button
                    type="button"
                    onClick={() => setBucketCompleted(item.id, false, null, null)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-taupe-readable hover:text-mocha transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t.dreamBoard.bucketList.undoExperienced}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenComplete(item)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sage-hover hover:text-mocha transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage" />
                    {t.dreamBoard.bucketList.markExperienced}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => deleteBucketItem(item.id)}
                  aria-label={t.dreamBoard.deleteCard}
                  className="p-1 rounded-lg text-taupe hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Add Experience Modal */}
      <ModalDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t.dreamBoard.bucketList.modal.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="bucket-title"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.bucketList.modal.titleLabel}
            </label>
            <textarea
              id="bucket-title"
              required
              autoFocus
              rows={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.dreamBoard.bucketList.modal.titlePlaceholder}
              className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bucket-category"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.bucketList.modal.categoryLabel}
            </label>
            <input
              id="bucket-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={t.dreamBoard.bucketList.modal.categoryPlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.dreamBoard.bucketList.modal.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover disabled:opacity-60 cursor-pointer"
            >
              {t.dreamBoard.bucketList.modal.save}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Mark as Experienced Modal */}
      <ModalDialog
        open={Boolean(completingItem)}
        onClose={() => setCompletingItem(null)}
        title={t.dreamBoard.bucketList.completeModal.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmComplete} className="space-y-4">
          <p className="text-xs text-taupe-readable leading-relaxed">
            {t.dreamBoard.bucketList.completeModal.subtitle}
          </p>

          <div>
            <label
              htmlFor="bucket-completed-date"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.bucketList.completeModal.dateLabel}
            </label>
            <input
              id="bucket-completed-date"
              type="date"
              required
              value={completedDate}
              onChange={(e) => setCompletedDate(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bucket-memory-note"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.bucketList.completeModal.noteLabel}
            </label>
            <textarea
              id="bucket-memory-note"
              rows={3}
              autoFocus
              value={memoryNote}
              onChange={(e) => setMemoryNote(e.target.value)}
              placeholder={t.dreamBoard.bucketList.completeModal.notePlaceholder}
              className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setCompletingItem(null)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.dreamBoard.bucketList.completeModal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover cursor-pointer"
            >
              {t.dreamBoard.bucketList.completeModal.confirm}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
