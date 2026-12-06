"use client";

import { HeroUIProvider } from "@heroui/react";
import { I18nProvider } from "@/lib/i18n/useI18n";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <HeroUIProvider>
        <I18nProvider>{children}</I18nProvider>
      </HeroUIProvider>
    </ThemeProvider>
  );
}
