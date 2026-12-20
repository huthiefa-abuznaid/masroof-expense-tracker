import { storagePrefix, choices } from "@/config/app-config";
export function readPreference(key) {
  const valid = choices[key];
  try {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(storagePrefix + key);
      if (valid.includes(stored)) return stored;
    }
  } catch {
    /* Browser policy may deny access. */
  }
  return valid[0];
}
export function savePreference(key, value) {
  if (typeof window === "undefined" || !choices[key]?.includes(value))
    return false;
  try {
    window.localStorage.setItem(storagePrefix + key, value);
    return true;
  } catch {
    return false;
  }
}
