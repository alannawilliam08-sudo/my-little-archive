"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calendar, Feather, Lock, MailOpen, Trash2 } from "lucide-react";
import {
  getLocalTodayIso,
  isLetterLocked,
  type LetterItem,
} from "@/types/archive";
import { useLanguage } from "@/context/LanguageContext";

function computeDaysUntil(unlockDate: string, todayIso: string): number {
  const [uy, um, ud] = unlockDate.split("-").map(Number);
  const [ty, tm, td] = todayIso.split("-").map(Number);
  const unlockUtc = Date.UTC(uy, (um || 1) - 1, ud || 1);
  const todayUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.max(0, Math.ceil((unlockUtc - todayUtc) / 86_400_000));
}

export function EnvelopeCard({
  letter,
  onOpen,
  onDelete,
}: {
  letter: LetterItem;
  onOpen: (letter: LetterItem) => void;
  onDelete: (letter: LetterItem) => void;
}) {
  const { t, formatDate } = useLanguage();
  const todayIso = getLocalTodayIso();
  const locked = isLetterLocked(letter, todayIso);
  const daysLeft = locked ? computeDaysUntil(letter.unlock_date, todayIso) : 0;

  const recipientLabel = t.letters.recipients[letter.recipient_type];
  const sealedText = t.letters.sealedUntil.replace(
    "{date}",
    formatDate(letter.unlock_date, "short")
  );
  const daysText = t.letters.daysRemaining.replace("{days}", String(daysLeft));

  return (
    <motion.article
      layout
      whileHover={locked ? { y: -2 } : { y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-border-warm envelope-paper shadow-paper overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle SVG Envelope Flap Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 110"
        preserveAspectRatio="none"
        className="w-full h-16 pointer-events-none select-none opacity-65"
      >
        <path
          d="M0 0 L200 94 L400 0"
          fill="rgba(226, 217, 206, 0.28)"
          stroke="#D7CBBC"
          strokeWidth="1.5"
        />
      </svg>

      {/* Decorative Postage Stamp (Top Right) */}
      <div
        aria-hidden="true"
        className="postage-stamp absolute top-3.5 right-3.5 w-12 h-14 rounded-xs flex flex-col items-center justify-center gap-0.5 text-taupe-readable select-none"
      >
        <Feather className="w-4 h-4 text-sage" />
        <span className="text-[9px] font-semibold tracking-wider">
          {letter.written_date.slice(0, 4)}
        </span>
      </div>

      {/* Wax Seal Medallion Centered on Flap Tip */}
      <div className="relative -mt-8 flex justify-center z-10">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-cream border-2 border-cream/30 ${
            locked ? "wax-seal-locked" : "wax-seal-unlocked"
          }`}
        >
          {locked ? (
            <Lock className="w-4 h-4" />
          ) : (
            <MailOpen className="w-4 h-4" />
          )}
        </div>
      </div>

      {/* Envelope Front Address Body */}
      <div className="px-5 pt-3 pb-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-sage-tint px-2.5 py-0.5 text-[10.5px] font-semibold text-sage-hover">
              {recipientLabel}
            </span>
            {!locked && letter.is_opened && (
              <span className="rounded-full bg-desk border border-border-warm px-2 py-0.5 text-[10px] font-medium text-taupe-readable">
                {t.letters.openedBadge}
              </span>
            )}
          </div>

          <h2 className="font-serif text-xl font-semibold text-mocha mt-2.5 leading-snug pr-8">
            {letter.title || recipientLabel}
          </h2>

          {/* Dates */}
          <div className="mt-3 space-y-1 text-xs text-taupe-readable">
            <p className="inline-flex items-center gap-1.5 mr-4">
              <Calendar className="w-3.5 h-3.5 text-taupe" />
              <span>
                {t.letters.writtenOn}: {formatDate(letter.written_date, "short")}
              </span>
            </p>
            {letter.recipient_type !== "past_self" && (
              <p className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-sage" />
                <span>
                  {t.letters.unlocksOn}: {formatDate(letter.unlock_date, "short")}
                </span>
              </p>
            )}
          </div>

          {/* Strictly Locked Notice (No content ever rendered!) */}
          {locked && (
            <div className="mt-4 rounded-xl bg-[#F6EFEA] border border-[#DFCFC4] px-3.5 py-2.5">
              <p className="text-xs font-semibold text-[#6F3B36]">
                {sealedText}
              </p>
              <p className="text-[11px] text-taupe-readable mt-0.5">
                {daysText}
              </p>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-5 pt-3 border-t border-border-warm/75 flex items-center justify-between gap-2">
          {locked ? (
            <span className="text-[11px] text-taupe-readable italic">
              {sealedText}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onOpen(letter)}
              className="inline-flex items-center gap-2 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <MailOpen className="w-3.5 h-3.5" />
              {letter.is_opened ? t.letters.readAgain : t.letters.openEnvelope}
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(letter)}
            aria-label={t.letters.deleteLetter}
            className="p-1.5 rounded-lg text-taupe hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
