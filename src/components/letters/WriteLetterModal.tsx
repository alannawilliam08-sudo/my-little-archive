"use client";

import React, { useEffect, useState } from "react";
import { Lock, Mail } from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import {
  getLocalTodayIso,
  type LetterRecipientType,
} from "@/types/archive";

function oneYearFromTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear() + 1}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

const RECIPIENT_OPTIONS: LetterRecipientType[] = [
  "future_self",
  "past_self",
  "birthday",
  "goal_achieved",
  "year_end",
];

export function WriteLetterModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { createLetter } = useArchive();
  const { t } = useLanguage();

  const [title, setTitle] = useState("");
  const [recipientType, setRecipientType] =
    useState<LetterRecipientType>("future_self");
  const [unlockDate, setUnlockDate] = useState(oneYearFromTodayIso());
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setRecipientType("future_self");
    setUnlockDate(oneYearFromTodayIso());
    setContent("");
  }, [open]);

  const isPastSelf = recipientType === "past_self";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      const today = getLocalTodayIso();
      await createLetter({
        title: title.trim() || t.letters.recipients[recipientType],
        recipient_type: recipientType,
        content: content.trim(),
        written_date: today,
        unlock_date: isPastSelf ? today : unlockDate || today,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t.letters.modal.title}
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Envelope Title */}
        <div>
          <label
            htmlFor="letter-title"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {t.letters.modal.letterTitleLabel}
          </label>
          <input
            id="letter-title"
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.letters.modal.letterTitlePlaceholder}
            className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 font-serif text-lg text-mocha placeholder:text-taupe/60 focus:border-sage focus:outline-none"
          />
        </div>

        {/* Recipient Tag Pills */}
        <div>
          <span className="block text-xs font-medium text-taupe-readable mb-1.5">
            {t.letters.modal.recipientLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {RECIPIENT_OPTIONS.map((opt) => {
              const active = recipientType === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRecipientType(opt)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-sage text-cream"
                      : "bg-desk/80 border border-border-warm text-taupe-readable hover:text-mocha"
                  }`}
                >
                  {t.letters.recipients[opt]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unlock Date (Hidden / Immediate for Past Self) */}
        {isPastSelf ? (
          <p className="rounded-xl bg-sage-tint/75 border border-sage/25 px-3.5 py-2.5 text-xs text-mocha">
            {t.letters.modal.pastSelfNote}
          </p>
        ) : (
          <div className="space-y-1.5">
            <label
              htmlFor="letter-unlock-date"
              className="block text-xs font-medium text-taupe-readable"
            >
              {t.letters.modal.unlockDateLabel}
            </label>
            <input
              id="letter-unlock-date"
              type="date"
              required
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
            />
            <p className="text-[11px] text-taupe-readable flex items-start gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#743B37] shrink-0 mt-0.5" />
              <span>{t.letters.modal.futureLockNote}</span>
            </p>
          </div>
        )}

        {/* Stationery Letter Body */}
        <div>
          <label
            htmlFor="letter-body"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {t.letters.modal.bodyLabel}
          </label>
          <textarea
            id="letter-body"
            required
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.letters.modal.bodyPlaceholder}
            className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-4 py-3 text-sm text-mocha leading-[1.85] placeholder:text-taupe/60 focus:border-sage focus:outline-none"
          />
        </div>

        {/* Footer Buttons */}
        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
          >
            {t.letters.modal.cancel}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover disabled:opacity-60 cursor-pointer"
          >
            {isPastSelf ? (
              <Mail className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            {isPastSelf
              ? t.letters.modal.savePastButton
              : t.letters.modal.sealButton}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
