"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { useThemeStore } from "@/stores";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const initTheme = useThemeStore((state) => state.initTheme);
  const syncSystemTheme = useThemeStore((state) => state.syncSystemTheme);
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);

  useEffect(() => {
    initTheme();
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => syncSystemTheme();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [initTheme, syncSystemTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {children}
        <Toaster
          theme={resolvedTheme}
          position="bottom-right"
          richColors
          closeButton
        />
      </MotionConfig>
    </QueryClientProvider>
  );
}
