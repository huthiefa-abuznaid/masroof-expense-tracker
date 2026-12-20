import { Wallet } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
export function Logo({ compact }) {
  const { t } = usePreferences();
  return (
    <div className="flex items-center gap-3">
      <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-white">
        <Wallet size={26} />
        <span className="absolute end-2 top-5 size-2 rounded-full bg-amber-400" />
      </span>
      <div className={compact ? "sr-only" : ""}>
        <strong className="text-xl font-bold">{t.brand}</strong>
        <p className="text-xs text-muted-foreground">{t.tagline}</p>
      </div>
    </div>
  );
}
