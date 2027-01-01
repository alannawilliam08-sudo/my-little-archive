"use client";

import React from "react";
import { Download, FileJson, FileText } from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import {
  exportArchiveAsJson,
  exportArchiveAsMarkdown,
} from "@/lib/export-archive";

export function ExportModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    journals,
    memories,
    years,
    visionItems,
    letters,
    aboutSnapshots,
    yearSongs,
    favorites,
    bucketList,
  } = useArchive();
  const { t } = useLanguage();

  const bundle = {
    journals,
    memories,
    years,
    visionItems,
    letters,
    aboutSnapshots,
    yearSongs,
    favorites,
    bucketList,
  };

  const summary = t.export.summary
    .replace("{journals}", String(journals.length))
    .replace("{memories}", String(memories.length))
    .replace("{years}", String(years.length))
    .replace("{vision}", String(visionItems.length))
    .replace("{letters}", String(letters.length))
    .replace("{about}", String(aboutSnapshots.length))
    .replace("{songs}", String(yearSongs.length))
    .replace("{favorites}", String(favorites.length))
    .replace("{bucket}", String(bucketList.length));

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t.export.title}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        <div>
          <p className="text-sm text-taupe-readable leading-relaxed">
            {t.export.subtitle}
          </p>
          <p className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-sage-tint px-3 py-1.5 text-xs font-medium text-mocha leading-relaxed">
            {summary}
          </p>
        </div>

        <div className="grid gap-3">
          <div className="rounded-xl border border-border-warm bg-polaroid p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-sage-tint p-2 text-sage-hover shrink-0">
                <FileJson className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-mocha">
                  {t.export.jsonTitle}
                </h2>
                <p className="text-xs text-taupe-readable mt-0.5 leading-relaxed">
                  {t.export.jsonDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => exportArchiveAsJson(bundle)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-sage px-3.5 py-2 text-xs font-medium text-cream hover:bg-sage-hover transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t.export.jsonButton}
            </button>
          </div>

          <div className="rounded-xl border border-border-warm bg-polaroid p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-desk p-2 text-mocha shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-mocha">
                  {t.export.mdTitle}
                </h2>
                <p className="text-xs text-taupe-readable mt-0.5 leading-relaxed">
                  {t.export.mdDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => exportArchiveAsMarkdown(bundle)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg border border-border-warm bg-cream px-3.5 py-2 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t.export.mdButton}
            </button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
