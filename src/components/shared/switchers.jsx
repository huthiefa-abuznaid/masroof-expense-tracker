import { Sun, Moon, Monitor, Languages, Check } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { Button } from "../ui/button";
export function ThemeSwitcher({ labels = false }) {
  const { t, theme, choose } = usePreferences();
  return (
    <div
      role="group"
      aria-label={t.theme}
      className="inline-flex flex-wrap gap-1 rounded-2xl bg-muted p-1"
    >
      {Object.entries({ light: Sun, dark: Moon, system: Monitor }).map(
        ([mode, Icon]) => (
          <Button
            key={mode}
            aria-label={t[mode]}
            title={t[mode]}
            aria-pressed={mode === theme}
            onClick={() => choose("theme", mode)}
            className={labels ? "px-3" : ""}
          >
            <Icon size={18} />
            {labels && t[mode]}
          </Button>
        ),
      )}
    </div>
  );
}
export function LanguageSwitcher({ options = false }) {
  const { t, language, choose } = usePreferences();
  const other = language === "ar" ? "en" : "ar";
  const labels = { en: "English", ar: "العربية" };
  if (options)
    return (
      <div
        role="group"
        aria-label={t.language}
        className="inline-flex rounded-2xl bg-muted p-1"
      >
        {Object.keys(labels).map((lang) => (
          <Button
            key={lang}
            className="px-3"
            aria-pressed={lang === language}
            onClick={() => choose("language", lang)}
          >
            {lang === language && <Check size={16} />}
            <span lang={lang}>{labels[lang]}</span>
          </Button>
        ))}
      </div>
    );
  return (
    <Button
      className="border px-3"
      aria-label={t.switchLanguage}
      onClick={() => choose("language", other)}
    >
      <Languages size={17} />
      <span lang={other}>{labels[other]}</span>
    </Button>
  );
}
