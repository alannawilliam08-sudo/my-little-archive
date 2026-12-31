import { AppShell } from "@/components/ui/AppShell";
import { JournalEditor } from "@/components/journal/JournalEditor";

export default async function NewJournalPage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const params = await searchParams;
  return (
    <AppShell>
      <JournalEditor initialPrompt={params.prompt ?? null} />
    </AppShell>
  );
}
