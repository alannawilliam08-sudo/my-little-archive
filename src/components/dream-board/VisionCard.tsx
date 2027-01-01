"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Quote,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { VisionItem } from "@/types/archive";
import { useLanguage } from "@/context/LanguageContext";

export function VisionCard({
  item,
  index,
  compact = false,
  onRequestRealize,
  onUndoRealize,
  onDelete,
}: {
  item: VisionItem;
  index: number;
  compact?: boolean;
  onRequestRealize: (item: VisionItem) => void;
  onUndoRealize: (item: VisionItem) => void;
  onDelete: (item: VisionItem) => void;
}) {
  const { t, formatDate } = useLanguage();

  const stampElement = item.is_realized && (
    <div
      aria-label={t.dreamBoard.realizedStamp}
      className="realized-ink-stamp absolute top-3.5 right-3 z-20 rounded-md px-2.5 py-1 text-[10px] font-bold pointer-events-none select-none"
    >
      {t.dreamBoard.realizedStamp}
    </div>
  );

  const footerActions = (
    <div className="pt-3 mt-3 border-t border-border-warm/70 flex items-center justify-between gap-2">
      {item.is_realized ? (
        <button
          type="button"
          onClick={() => onUndoRealize(item)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-taupe-readable hover:text-mocha transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          {t.dreamBoard.unmarkRealized}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onRequestRealize(item)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sage-hover hover:text-mocha transition-colors cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-sage" />
          {t.dreamBoard.markRealized}
        </button>
      )}

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={t.dreamBoard.deleteCard}
        className="p-1 rounded-lg text-taupe hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const realizedReflectionBlock = item.is_realized && item.realized_note && (
    <div className="mt-3 rounded-xl bg-sage-tint/80 border border-sage/25 px-3 py-2.5">
      <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-sage-hover">
        {t.dreamBoard.reflectionLabel}
      </span>
      <p className="text-xs text-mocha mt-1 leading-relaxed">
        {item.realized_note}
      </p>
    </div>
  );

  if (item.type === "image") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="break-inside-avoid relative pt-2"
      >
        {/* CSS Washi Tape Strip */}
        <div
          aria-hidden="true"
          className={`washi-tape ${
            index % 2 === 0 ? "" : "washi-tape-warm"
          } top-0 left-1/2 -translate-x-1/2 z-10 ${
            index % 2 === 0 ? "-rotate-2" : "rotate-2"
          }`}
        />
        <div className="relative bg-polaroid border border-border-warm rounded-md shadow-polaroid p-3 pb-4">
          {stampElement}
          <div className="aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-desk">
            <img
              src={item.image_url || "/demo-memories/dalat-morning.svg"}
              alt={item.content || "Dream board inspiration"}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <p
            className={`font-handwriting text-mocha mt-3 leading-snug ${
              compact ? "text-lg" : "text-[20px]"
            }`}
          >
            {item.content}
          </p>

          {item.deadline && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-taupe-readable">
              <Calendar className="w-3 h-3 text-sage" />
              {t.dreamBoard.targetDateLabel}: {formatDate(item.deadline, "short")}
            </p>
          )}

          {realizedReflectionBlock}
          {footerActions}
        </div>
      </motion.article>
    );
  }

  if (item.type === "quote") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="break-inside-avoid relative"
      >
        <div
          className={`relative rounded-2xl border p-5 sm:p-6 shadow-paper ${
            index % 2 === 0
              ? "bg-sage-tint/75 border-sage/30"
              : "bg-desk/75 border-border-warm"
          }`}
        >
          {stampElement}
          <Quote className="w-5 h-5 text-sage mb-3 opacity-80" />
          <blockquote className="font-serif text-lg sm:text-[19px] text-mocha leading-relaxed whitespace-pre-line italic">
            {item.content}
          </blockquote>

          {realizedReflectionBlock}
          {footerActions}
        </div>
      </motion.article>
    );
  }

  // Soft Goal / Wish Card
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="break-inside-avoid relative"
    >
      <div className="relative rounded-2xl border border-border-warm bg-polaroid p-5 shadow-paper">
        {stampElement}
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sage-hover mb-2">
          <Sparkles className="w-3 h-3" />
          <span>{t.dreamBoard.types.goal}</span>
        </div>

        <h3 className="font-serif text-lg font-semibold text-mocha leading-snug pr-16">
          {item.title || item.content}
        </h3>

        {item.title && item.content && (
          <p className="text-sm text-taupe-readable mt-2 leading-relaxed whitespace-pre-line">
            {item.content}
          </p>
        )}

        {item.deadline && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-desk/80 px-2.5 py-0.5 text-[11px] font-medium text-taupe-readable">
            <Calendar className="w-3 h-3 text-sage" />
            {formatDate(item.deadline, "short")}
          </p>
        )}

        {realizedReflectionBlock}
        {footerActions}
      </div>
    </motion.article>
  );
}
