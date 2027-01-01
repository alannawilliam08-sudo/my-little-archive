"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Feather, MailOpen, X } from "lucide-react";
import { isLetterLocked, type LetterItem } from "@/types/archive";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useLanguage } from "@/context/LanguageContext";

export function LetterReaderModal({
  letter,
  open,
  onClose,
}: {
  letter: LetterItem | null;
  open: boolean;
  onClose: () => void;
}) {
  const { t, formatDate } = useLanguage();
  const [unfolded, setUnfolded] = useState(false);

  useEffect(() => {
    if (!open || !letter) {
      setUnfolded(false);
      return;
    }
    setUnfolded(false);
    const timer = setTimeout(() => setUnfolded(true), 460);
    return () => clearTimeout(timer);
  }, [open, letter?.id]);

  // Strict safeguard: never render locked letter body
  const safeToShow = letter !== null && !isLetterLocked(letter);

  return (
    <ModalDialog
      open={open && safeToShow}
      onClose={onClose}
      hideHeader
      ariaLabel={letter?.title || t.letters.title}
      maxWidthClass="max-w-2xl"
    >
      {letter && safeToShow && (
        <div className="relative py-2">
          <AnimatePresence mode="wait">
            {!unfolded ? (
              /* Stage 1: Envelope Flap Opening Animation */
              <motion.div
                key="opening-envelope"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-border-warm envelope-paper shadow-notebook p-10 text-center space-y-4"
              >
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: -145 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto w-14 h-14 rounded-full wax-seal-unlocked flex items-center justify-center text-cream"
                >
                  <MailOpen className="w-6 h-6" />
                </motion.div>
                <p className="font-serif text-lg text-mocha italic">
                  {t.letters.reader.opening}
                </p>
              </motion.div>
            ) : (
              /* Stage 2: Unfolded Lined Stationery Paper */
              <motion.article
                key="stationery-sheet"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-mocha/30 bg-polaroid p-2 shadow-notebook max-h-[calc(100dvh-3rem)] flex flex-col"
              >
                <div className="rounded-xl border border-border-warm bg-cream overflow-y-auto flex flex-col">
                  {/* Stationery Header */}
                  <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-border-warm/80 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
                          <Feather className="w-3.5 h-3.5" />
                          {t.letters.reader.postmark}
                        </span>
                        <span className="rounded-full bg-sage-tint px-2.5 py-0.5 text-[10.5px] font-semibold text-sage-hover">
                          {t.letters.recipients[letter.recipient_type]}
                        </span>
                      </div>

                      <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-mocha mt-2 leading-tight">
                        {letter.title}
                      </h1>

                      <p className="text-xs text-taupe-readable mt-1.5">
                        {t.letters.writtenOn}:{" "}
                        {formatDate(letter.written_date, "long")}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label={t.letters.reader.close}
                      className="p-1.5 rounded-full text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Lined Stationery Body */}
                  <div className="lined-notepad px-6 sm:px-9 py-5 min-h-[240px]">
                    <p className="text-[15px] text-mocha leading-[32px] whitespace-pre-line">
                      {letter.content}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="px-6 sm:px-8 py-4 border-t border-border-warm/80 bg-cream flex items-center justify-between gap-3">
                    <span className="font-handwriting text-lg text-taupe-readable">
                      MY LITTLE ARCHIVE
                    </span>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors cursor-pointer"
                    >
                      {t.letters.reader.close}
                    </button>
                  </div>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      )}
    </ModalDialog>
  );
}
