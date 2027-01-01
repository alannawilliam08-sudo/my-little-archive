import { AppShell } from "@/components/ui/AppShell";
import { DreamBoardView } from "@/components/dream-board/DreamBoardView";

export default async function DreamBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const params = await searchParams;
  return (
    <AppShell>
      <DreamBoardView initialOpenNew={params.new === "1"} />
    </AppShell>
  );
}
