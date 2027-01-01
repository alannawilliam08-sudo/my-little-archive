"use client";

import React, { useEffect, useState } from "react";
import { BookHeart, Feather, Lock, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  isSupabaseConfigured,
  PREVIEW_COOKIE_NAME,
} from "@/lib/supabase/config";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

function clearPreviewCookie() {
  document.cookie = `${PREVIEW_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
}

export default function LoginPage() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const supabaseReady = isSupabaseConfigured();

  // Handle OAuth hash-fragment sessions or already-active sessions, and surface callback errors
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      setErrorMsg(t.auth.invalidCredentials);
    }

    const supabase = createClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session) {
        clearPreviewCookie();
        window.location.replace("/");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [t.auth.invalidCredentials]);

  const handleEnterPreview = () => {
    document.cookie = `${PREVIEW_COOKIE_NAME}=1; path=/; max-age=2592000; samesite=lax`;
    window.location.replace("/");
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(t.auth.supabaseNotConfigured);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorMsg(error.message || t.auth.invalidCredentials);
        } else if (data.session) {
          clearPreviewCookie();
          window.location.replace("/");
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
        } else if (data.session) {
          // Email confirmation is disabled in Supabase — user is signed in immediately
          clearPreviewCookie();
          window.location.replace("/");
        } else {
          setInfoMsg(t.auth.checkEmail);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(t.auth.supabaseNotConfigured);
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="min-h-dvh bg-desk flex flex-col items-center justify-center px-4 py-10 relative">
      {/* Top Language Toggle */}
      <div className="fixed top-4 right-4 z-20">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-4xl grid lg:grid-cols-[1.08fr_1fr] gap-6 items-stretch">
        {/* Left Stationery Card — Auth Form */}
        <section className="relative bg-cream rounded-2xl border border-border-warm shadow-notebook p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sage">
              <Feather className="w-5 h-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-taupe-readable">
                {t.app.name}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-[34px] font-semibold text-mocha mt-3 leading-tight">
              {t.auth.welcome}
            </h1>
            <p className="text-sm text-taupe-readable mt-2 leading-relaxed">
              {t.auth.subtitle}
            </p>

            {/* Sign In / Create Archive Switch */}
            <div className="mt-6 inline-flex rounded-xl bg-desk p-1 border border-border-warm/80">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "signin"
                    ? "bg-cream text-mocha shadow-xs"
                    : "text-taupe-readable hover:text-mocha"
                }`}
              >
                {t.auth.signInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "signup"
                    ? "bg-cream text-mocha shadow-xs"
                    : "text-taupe-readable hover:text-mocha"
                }`}
              >
                {t.auth.signUpTab}
              </button>
            </div>

            {!supabaseReady && (
              <div className="mt-4 rounded-xl border border-sage/30 bg-sage-tint/70 px-3.5 py-2.5 text-xs text-mocha leading-relaxed">
                {t.auth.supabaseNotConfigured}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-taupe-readable mb-1.5"
                >
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 text-sm text-mocha placeholder:text-taupe/70 focus:border-sage focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-taupe-readable mb-1.5"
                >
                  {t.auth.passwordLabel}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 text-sm text-mocha placeholder:text-taupe/70 focus:border-sage focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs text-[#9C4A3A] bg-[#FBF1EE] border border-[#E7C6BD] rounded-lg px-3 py-2"
                >
                  {errorMsg}
                </p>
              )}

              {infoMsg && (
                <p className="text-xs text-sage-hover bg-sage-tint border border-sage/30 rounded-lg px-3 py-2">
                  {infoMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-cream hover:bg-sage-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {mode === "signin"
                  ? t.auth.signInButton
                  : t.auth.signUpButton}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border-warm" />
              <span className="text-xs text-taupe-readable">
                {t.auth.orDivider}
              </span>
              <div className="h-px flex-1 bg-border-warm" />
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-border-warm bg-polaroid px-4 py-2.5 text-sm font-medium text-mocha hover:bg-desk/70 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {t.auth.googleButton}
            </button>
          </div>

          <p className="mt-6 flex items-center gap-1.5 text-[11px] text-taupe-readable">
            <Lock className="w-3.5 h-3.5 text-sage" />
            {t.auth.privacyFooter}
          </p>
        </section>

        {/* Right Scrapbook Card — Instant Preview Mode + Polaroid Visual */}
        <section className="relative rounded-2xl border border-border-warm bg-sage-tint/75 p-7 sm:p-9 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cream/90 border border-border-warm px-3 py-1 text-[11px] font-semibold text-sage-hover">
              <Sparkles className="w-3.5 h-3.5" />
              {t.app.previewBadge}
            </div>

            <h2 className="font-serif text-2xl font-semibold text-mocha mt-4">
              {t.auth.previewTitle}
            </h2>
            <p className="text-sm text-taupe-readable mt-2 leading-relaxed">
              {t.auth.previewDesc}
            </p>

            {/* Decorative Polaroid Sample */}
            <div className="relative mt-7 mx-auto max-w-[235px] -rotate-2">
              <div
                aria-hidden="true"
                className="washi-tape -top-2.5 left-1/2 -translate-x-1/2 -rotate-2"
              />
              <div className="bg-polaroid p-2.5 pb-5 rounded-sm shadow-polaroid border border-border-warm/70">
                <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-desk">
                  <img
                    src="/demo-memories/dalat-morning.svg"
                    alt="Misty pine hills and morning coffee"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-handwriting text-lg text-mocha mt-2.5 text-center leading-tight">
                  Misty coffee morning in Đà Lạt
                </p>
                <p className="text-[10px] text-taupe-readable text-center mt-0.5">
                  Dec 30, 2026
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-sage/20">
            <button
              type="button"
              onClick={handleEnterPreview}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-mocha px-4 py-3 text-sm font-medium text-cream hover:bg-[#3A3129] transition-colors shadow-paper cursor-pointer"
            >
              <BookHeart className="w-4 h-4 text-sage-tint" />
              {t.auth.previewCta}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
