import { AppShell } from "@/components/ui/AppShell";
import { LettersView } from "@/components/letters/LettersView";

export default async function LettersPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const params = await searchParams;
  return (
    <AppShell>
      <LettersView initialOpenNew={params.new === "1"} />
    </AppShell>
  );
}
