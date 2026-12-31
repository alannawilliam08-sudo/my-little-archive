"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "@/context/LanguageContext";
import { ArchiveProvider } from "@/lib/archive-store";
import type { ArchiveUser, Locale } from "@/types/archive";

export function Providers({
  initialLocale,
  hasLocaleCookie,
  initialUser,
  children,
}: {
  initialLocale: Locale;
  hasLocaleCookie: boolean;
  initialUser: ArchiveUser | null;
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider
        initialLocale={initialLocale}
        hasLocaleCookie={hasLocaleCookie}
      >
        <ArchiveProvider initialUser={initialUser}>{children}</ArchiveProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
