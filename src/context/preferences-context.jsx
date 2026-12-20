"use client";
import {
  createContext,
  useLayoutEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { choices } from "@/config/app-config";
import { readPreference, savePreference } from "@/lib/storage";
import en from "@/i18n/en";
import ar from "@/i18n/ar";
export const PreferencesContext = createContext(null);
const defaults = Object.fromEntries(
  Object.entries(choices).map(([key, values]) => [key, values[0]]),
);
export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(defaults);
  const [system, setSystem] = useState("light");
  const [ready, setReady] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const resolvedTheme = prefs.theme === "system" ? system : prefs.theme;
  const t = prefs.language === "ar" ? ar : en;
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      setSystem(media.matches ? "dark" : "light");
    }
    function restore() {
      setPrefs(
        Object.fromEntries(
          Object.keys(choices).map((key) => [key, readPreference(key)]),
        ),
      );
      sync();
      setReady(true);
    }
    restore();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.lang = prefs.language;
    root.dir = prefs.language === "ar" ? "rtl" : "ltr";
    root.dataset.theme = resolvedTheme;
  }, [ready, prefs.language, resolvedTheme]);
  const choose = useCallback((key, value) => {
    if (!choices[key]?.includes(value)) return;
    setPrefs((prev) =>
      prev[key] === value ? prev : { ...prev, [key]: value },
    );
    if (!savePreference(key, value)) setTemporary(true);
  }, []);
  const value = useMemo(
    () => ({ ...prefs, choose, t, resolvedTheme }),
    [prefs, choose, t, resolvedTheme],
  );
  return (
    <PreferencesContext.Provider value={value}>
      {temporary && (
        <div
          role="status"
          className="bg-amber-100 p-2 text-center text-sm text-amber-950"
        >
          {t.temporary}
        </div>
      )}
      {children}
    </PreferencesContext.Provider>
  );
}
