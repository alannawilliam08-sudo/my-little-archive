import { AppShell } from "@/components/ui/AppShell";
import { YearbookView } from "@/components/years/YearbookView";

export default async function YearsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const params = await searchParams;
  const parsed = params.year ? Number(params.year) : undefined;
  const initialYear = parsed && !Number.isNaN(parsed) ? parsed : undefined;

  return (
    <AppShell>
      <YearbookView initialYear={initialYear} />
    </AppShell>
  );
}
