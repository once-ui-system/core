import type { ReactNode } from "react";
import { DataThemeProvider } from "../contexts/DataThemeProvider.js";
import { IconProvider } from "../contexts/IconProvider.js";
import { LayoutProvider } from "../contexts/LayoutProvider.js";
import { ThemeProvider } from "../contexts/ThemeProvider.js";
import { ToastProvider } from "../contexts/ToastProvider.js";

/** The providers an app has around everything it renders, runtime surfaces included. */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <LayoutProvider>
    <ThemeProvider>
      <DataThemeProvider>
        <ToastProvider>
          <IconProvider>{children}</IconProvider>
        </ToastProvider>
      </DataThemeProvider>
    </ThemeProvider>
  </LayoutProvider>
);
