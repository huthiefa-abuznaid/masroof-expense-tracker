"use client";
import { Options } from "@/components/shared/options";
import { usePreferences } from "@/hooks/use-preferences";
import { currency } from "@/config/app-config";
import { Card } from "@/components/ui/card";
import { LanguageSwitcher, ThemeSwitcher } from "@/components/shared/switchers";
function Row({ label, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t py-5">
      <h3 className="font-semibold">{label}</h3>
      {children}
    </div>
  );
}
export default function Settings() {
  const { t, sidebar, choose, expenseView: view, density } = usePreferences();
  const setView = (v) => choose("expenseView", v),
    setDensity = (v) => choose("density", v);
  return (
    <Card className="mx-auto max-w-3xl sm:p-7">
      <h2>{t.preferences}</h2>
      <p className="mb-5 mt-2 text-sm text-muted-foreground">{t.saved}</p>
      <Row label={t.language}>
        <LanguageSwitcher options />
      </Row>
      <Row label={t.theme}>
        <ThemeSwitcher labels />
      </Row>
      <Row label={t.currency}>
        <div className="text-end">
          <bdi dir="ltr" className="font-semibold text-brand">
            {currency.symbol} {currency.code}
          </bdi>
          <p className="mt-1 text-sm text-muted-foreground">{t.fixed}</p>
        </div>
      </Row>

      {[
        ["view", ["table", "cards"], view, setView],
        ["density", ["comfortable", "compact"], density, setDensity],
        [
          "sidebar",
          ["expanded", "collapsed"],
          sidebar,
          (v) => choose("sidebar", v),
        ],
      ].map(([k, list, value, change]) => (
        <Row key={k} label={t[k]}>
          <select
            aria-label={t[k]}
            value={value}
            onChange={(e) => change(e.target.value)}
          >
            <Options list={list} />
          </select>
        </Row>
      ))}
    </Card>
  );
}
