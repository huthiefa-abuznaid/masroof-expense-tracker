import { useContext } from "react";
import { PreferencesContext } from "@/context/preferences-context";
export function usePreferences() {
  const prefs = useContext(PreferencesContext);
  if (!prefs) throw Error("Missing PreferencesProvider");
  return prefs;
}
