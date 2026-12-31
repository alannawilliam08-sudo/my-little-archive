"use client";

import React from "react";
import { motion } from "framer-motion";
import { Images, MapPin } from "lucide-react";
import type { MemoryItem } from "@/types/archive";
import { useI18n } from "@/lib/i18n";

export function getDeterministicTilt(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  // Range between -2deg and +2deg
  const normalized = (hash % 41) / 10 - 2;
  return Math.round(normalized * 10) / 10;
}

export function PolaroidCard({
  memory,
  onClick,
  tiltOverride,
  tapeVariant = "sage",
  compact = false,
}: {
  memory: MemoryItem;
  onClick?: () => void;
  tiltOverride?: number;
  tapeVariant?: "sage" | "warm";
  compact?: boolean;
}) {
  const { formatDate } = useI18n();
  const tilt = tiltOverride ?? getDeterministicTilt(memory.id);
  const coverPhoto = memory.photos[0]?.url || "/demo-memories/dalat-morning.svg";
  const photoCount = memory.photos.length;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, rotate: 0, scale: 1.015 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotate: `${tilt}deg` }}
      className="group relative w-full text-left cursor-pointer focus-visible:rounded-sm"
    >
      {/* Semi-transparent CSS Washi Tape Strip */}
      <div
        aria-hidden="true"
        className={`washi-tape ${
          tapeVariant === "warm" ? "washi-tape-warm" : ""
        } -top-2.5 left-1/2 -translate-x-1/2 z-10 ${
          tilt >= 0 ? "-rotate-2" : "rotate-2"
        }`}
      />

      {/* Cream-white Polaroid Frame */}
      <div
        className={`bg-polaroid border border-border-warm/80 rounded-[3px] shadow-polaroid transition-shadow group-hover:shadow-[0_18px_36px_-12px_rgba(74,63,53,0.22)] ${
          compact ? "p-2.5 pb-4" : "p-3 pb-5"
        }`}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-desk">
          <img
            src={coverPhoto}
            alt={memory.caption || "Memory photograph"}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {photoCount > 1 && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-mocha/75 backdrop-blur-xs px-2 py-0.5 text-[10px] font-medium text-cream">
              <Images className="w-3 h-3" />
              {photoCount}
            </span>
          )}
        </div>

        <div className={compact ? "mt-2.5 px-0.5" : "mt-3 px-0.5"}>
          <p
            className={`font-handwriting text-mocha leading-snug line-clamp-2 ${
              compact ? "text-lg" : "text-[20px]"
            }`}
          >
            {memory.caption || "Untitled moment"}
          </p>
          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-taupe-readable">
            <span>{formatDate(memory.memory_date, "short")}</span>
            {memory.location_name && (
              <span className="inline-flex items-center gap-0.5 truncate max-w-[55%]">
                <MapPin className="w-3 h-3 shrink-0 text-sage" />
                <span className="truncate">{memory.location_name}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}
