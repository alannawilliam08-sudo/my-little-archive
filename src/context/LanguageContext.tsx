"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import enMessages from "@/messages/en.json";
import viMessages from "@/messages/vi.json";
import type { Locale } from "@/types/archive";
import { LOCALE_COOKIE_NAME } from "@/lib/supabase/config";

export type Messages = typeof enMessages;

const STORAGE_KEY = "mla_locale";

const DICTIONARIES: Record<Locale, Messages> = {
  en: enMessages,
  vi: viMessages,
};

export interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Messages;
  formatDate: (dateStr: string, style?: "long" | "medium" | "short") => string;
  formatMonthYear: (dateStr: string) => string;
  translateTag: (tag: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function parseDateParts(dateStr: string): Date {
  // Parse YYYY-MM-DD as local calendar date without timezone drift
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(dateStr);
}

export function LanguageProvider({
  initialLocale = "en",
  hasLocaleCookie = false,
  children,
}: {
  initialLocale?: Locale;
  hasLocaleCookie?: boolean;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Sync localStorage preference on initial client mount when cookie wasn't explicitly set
  useEffect(() => {
    if (!hasLocaleCookie) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "en" || stored === "vi") {
          if (stored !== locale) {
            setLocaleState(stored);
          }
          document.cookie = `${LOCALE_COOKIE_NAME}=${stored}; path=/; max-age=31536000; samesite=lax`;
        }
      } catch {
        // Ignore storage restrictions
      }
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "vi" : "en");
  }, [locale, setLocale]);

  const value = useMemo<LanguageContextValue>(() => {
    const t = DICTIONARIES[locale];
    const intlLocale = locale === "vi" ? "vi-VN" : "en-US";

    const formatDate = (
      dateStr: string,
      style: "long" | "medium" | "short" = "medium"
    ) => {
      if (!dateStr) return "";
      const date = parseDateParts(dateStr);
      if (Number.isNaN(date.getTime())) return dateStr;

      if (style === "long") {
        return new Intl.DateTimeFormat(intlLocale, {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }).format(date);
      }
      if (style === "short") {
        return new Intl.DateTimeFormat(intlLocale, {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(date);
      }
      return new Intl.DateTimeFormat(intlLocale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date);
    };

    const formatMonthYear = (dateStr: string) => {
      const date = parseDateParts(dateStr);
      if (Number.isNaN(date.getTime())) return dateStr;
      return new Intl.DateTimeFormat(intlLocale, {
        year: "numeric",
        month: "long",
      }).format(date);
    };

    const translateTag = (tag: string) => {
      const map = t.journal.tags as Record<string, string>;
      return map[tag] ?? tag;
    };

    return {
      locale,
      setLocale,
      toggleLocale,
      t,
      formatDate,
      formatMonthYear,
      translateTag,
    };
  }, [locale, setLocale, toggleLocale]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
