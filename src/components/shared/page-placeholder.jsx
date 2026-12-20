"use client";
import { usePreferences } from "@/hooks/use-preferences";
import { navigation } from "@/config/navigation";
import { Card } from "../ui/card";
export function PagePlaceholder({ section, title = section }) {
  const { t } = usePreferences();
  const Icon = navigation.find((n) => n.key === section).icon;
  return (
    <Card className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{t[title]}</h2>
        <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-2 rounded-full bg-accent" />
          {t.future}
        </span>
      </div>
      <div className="mt-5 grid flex-1 place-content-center justify-items-center gap-4 rounded-xl border border-dashed bg-background/60 px-5 py-12 text-center">
        <div className="rounded-2xl bg-highlight p-4 text-brand">
          <Icon size={28} />
        </div>
        <p className="max-w-xs text-sm leading-6 text-muted-foreground">
          {t[section + "Hint"]}
        </p>
      </div>
    </Card>
  );
}
