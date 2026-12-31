import { AppShell } from "@/components/ui/AppShell";
import { MemoriesView } from "@/components/memories/MemoriesView";

export default async function MemoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const params = await searchParams;
  return (
    <AppShell>
      <MemoriesView initialOpenNew={params.new === "1"} />
    </AppShell>
  );
}
