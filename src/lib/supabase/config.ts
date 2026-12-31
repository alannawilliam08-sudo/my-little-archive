export const PREVIEW_COOKIE_NAME = "mla_preview";
export const LOCALE_COOKIE_NAME = "mla_locale";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("your-project-ref") || key.includes("your-supabase-anon-key")) {
    return false;
  }
  return url.startsWith("http://") || url.startsWith("https://");
}
