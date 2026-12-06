"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getLanguageByCode, isRtlLanguage } from "@/lib/translation/languages";
import { BASE_STRINGS, PRELOADED_LOCALES, StringKey } from "./strings";

interface I18nContextValue {
  locale: string;
  isRtl: boolean;
  isTranslatingUi: boolean;
  setLocale: (code: string) => void;
  t: (key: StringKey) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en-GB",
  isRtl: false,
  isTranslatingUi: false,
  setLocale: () => {},
  t: (key) => BASE_STRINGS[key],
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<string>("en-GB");
  const [dynamicCache, setDynamicCache] = useState<Record<string, Partial<Record<StringKey, string>>>>({});
  const [isTranslatingUi, setIsTranslatingUi] = useState(false);

  // Auto-detect browser language on first mount
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("verba_locale") : null;
    if (saved) {
      setLocaleState(saved);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.language) {
      const matched = getLanguageByCode(navigator.language);
      setLocaleState(matched.code);
    }
  }, []);

  // Mirror RTL layout direction when switching to Arabic, Urdu, Hebrew, or Persian
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dir = isRtlLanguage(locale) ? "rtl" : "ltr";
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback(async (newCode: string) => {
    const matched = getLanguageByCode(newCode);
    setLocaleState(matched.code);
    if (typeof window !== "undefined") {
      localStorage.setItem("verba_locale", matched.code);
    }

    const baseCode = matched.code.split("-")[0].toLowerCase();
    if (baseCode === "en" || PRELOADED_LOCALES[baseCode] || dynamicCache[matched.code]) {
      return;
    }

    // Dynamically translate UI strings via our translation API for any language
    try {
      setIsTranslatingUi(true);
      const keys = Object.keys(BASE_STRINGS) as StringKey[];
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceLang: "en-GB",
          targetLang: matched.code,
          tone: "neutral",
          segments: keys.map((k, idx) => ({ id: k, start: idx, end: idx, text: BASE_STRINGS[k] })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const mapped: Partial<Record<StringKey, string>> = {};
        for (const seg of data.segments || []) {
          mapped[seg.id as StringKey] = seg.translatedText;
        }
        setDynamicCache((prev) => ({ ...prev, [matched.code]: mapped }));
      }
    } catch {
      // Graceful fallback to British English
    } finally {
      setIsTranslatingUi(false);
    }
  }, [dynamicCache]);

  const t = useCallback(
    (key: StringKey): string => {
      const baseCode = locale.split("-")[0].toLowerCase();
      if (baseCode === "en") return BASE_STRINGS[key];
      return (
        dynamicCache[locale]?.[key] ??
        PRELOADED_LOCALES[baseCode]?.[key] ??
        BASE_STRINGS[key]
      );
    },
    [locale, dynamicCache]
  );

  return (
    <I18nContext.Provider
      value={{
        locale,
        isRtl: isRtlLanguage(locale),
        isTranslatingUi,
        setLocale,
        t,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
