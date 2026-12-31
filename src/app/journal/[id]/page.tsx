"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/ui/AppShell";
import { JournalEditor } from "@/components/journal/JournalEditor";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";

export default function JournalEntryPage() {
  const params = useParams<{ id: string }>();
  const { journals, loading } = useArchive();
  const { t } = useI18n();

  const entry = journals.find((j) => j.id === params.id);

  return (
    <AppShell>
      {loading ? (
        <div className="max-w-3xl mx-auto h-96 rounded-2xl bg-desk/60 animate-pulse" />
      ) : entry ? (
        <JournalEditor key={entry.id} existingEntry={entry} />
      ) : (
        <div className="max-w-md mx-auto py-16 text-center space-y-3">
          <h1 className="font-serif text-2xl font-semibold text-mocha">
            {t.journal.emptyTitle}
          </h1>
          <Link
            href="/journal"
            className="inline-flex text-sm font-medium text-sage-hover hover:underline"
          >
            ← {t.journal.editor.backToJournal}
          </Link>
        </div>
      )}
    </AppShell>
  );
}
