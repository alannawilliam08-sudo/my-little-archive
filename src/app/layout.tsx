import type { Metadata } from "next";
import { cookies } from "next/headers";
import {
  Be_Vietnam_Pro,
  Patrick_Hand,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/ui/Providers";
import {
  isSupabaseConfigured,
  LOCALE_COOKIE_NAME,
  PREVIEW_COOKIE_NAME,
} from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { ArchiveUser, Locale } from "@/types/archive";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: ["400"],
  variable: "--font-patrick-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MY LITTLE ARCHIVE — Personal Journal & Keepsake Box",
  description:
    "A private, minimalist scrapbook for quiet diary entries, Polaroid memories, and annual yearbooks.",
};

async function getInitialSession(): Promise<{
  locale: Locale;
  hasLocaleCookie: boolean;
  user: ArchiveUser | null;
}> {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const hasLocaleCookie = localeCookie === "en" || localeCookie === "vi";
  const locale: Locale = localeCookie === "vi" ? "vi" : "en";

  const isPreview = cookieStore.get(PREVIEW_COOKIE_NAME)?.value === "1";

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        return {
          locale,
          hasLocaleCookie,
          user: {
            id: user.id,
            email: user.email ?? "",
            name:
              (user.user_metadata?.full_name as string | undefined) ??
              user.email?.split("@")[0],
            isPreview: false,
          },
        };
      }
    }
  }

  if (isPreview) {
    return {
      locale,
      hasLocaleCookie,
      user: {
        id: "preview-owner",
        email: "preview@mylittlearchive.local",
        name: "Archive Keeper",
        isPreview: true,
      },
    };
  }

  return { locale, hasLocaleCookie, user: null };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, hasLocaleCookie, user } = await getInitialSession();

  return (
    <html
      lang={locale}
      className={`${playfair.variable} ${beVietnamPro.variable} ${patrickHand.variable} h-full`}
    >
      <body className="min-h-full bg-desk text-mocha font-sans">
        <div className="paper-grain" aria-hidden="true" />
        <Providers
          initialLocale={locale}
          hasLocaleCookie={hasLocaleCookie}
          initialUser={user}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
