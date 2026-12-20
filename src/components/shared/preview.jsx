"use client";
import { useState, useLayoutEffect, useRef, useEffect } from "react";
import {
  Wallet,
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  HeartPulse,
  GraduationCap,
  Gamepad2,
  House,
  Plane,
  Coffee,
  Gift,
  Smartphone,
  Briefcase,
  Ellipsis,
  X,
  Info,
  CircleCheck,
  CircleAlert,
  TriangleAlert,
  Search,
  ChartPie,
  Shapes,
  Plus,
} from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { colors } from "@/data/preview";
import { formatMinorUnits } from "@/lib/currency";
import { locales } from "@/config/app-config";
import { Button } from "../ui/button";
export const icons = {
  wallet: Wallet,
  utensils: Utensils,
  car: Car,
  bag: ShoppingBag,
  receipt: Receipt,
  heart: HeartPulse,
  cap: GraduationCap,
  game: Gamepad2,
  home: House,
  plane: Plane,
  coffee: Coffee,
  gift: Gift,
  phone: Smartphone,
  briefcase: Briefcase,
  dots: Ellipsis,
};
export { useFinance } from "@/context/finance-context";
export function useFormat() {
  const { t, language } = usePreferences();
  const locale = locales[language];
  return {
    t,
    language,
    money: (n) => formatMinorUnits(n, language),
    num: (n) => n.toLocaleString(locale),
    percent: (n) =>
      n.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }),
    date: (s, options = { day: "numeric", month: "short", year: "numeric" }) =>
      new Date(s.slice(0, 10) + "T12:00:00").toLocaleDateString(
        locale,
        options,
      ),
  };
}
export function Badge({ category, name }) {
  const { t } = usePreferences();
  const Icon = icons[category.icon];
  const color = colors[category.color];
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-sm font-medium">
      <span
        className="grid size-9 shrink-0 place-items-center rounded-xl"
        style={{ background: color }}
      >
        <Icon color="white" size={18} />
      </span>
      {name || category.name || t[category.id]}
    </span>
  );
}
export function Heading({ title, subtitle, add, label, children }) {
  const { t } = usePreferences();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">{t[title]}</h2>
        </div>
        <p className="sub mt-1">{t[subtitle]}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {add && (
          <Button className="primary" onClick={add}>
            <Plus size={18} />
            {t[label]}
          </Button>
        )}
      </div>
    </div>
  );
}
export function Dialog({ title, close, children }) {
  const { t } = usePreferences();
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current,
      opener = document.activeElement;
    node.showModal();
    node.querySelector("input,select,[data-cancel]")?.focus();
    return () => {
      node.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      className="m-auto max-h-[90dvh] w-[min(92vw,34rem)] rounded-2xl bg-card p-5 text-foreground shadow-xl backdrop:bg-slate-950/50"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2>{title}</h2>
        <Button aria-label={t.dismiss} onClick={close}>
          <X size={19} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
export function Footer({ close, action = "save", disabled = false }) {
  const { t } = usePreferences();
  return (
    <div className="col-span-full flex flex-wrap justify-end gap-2 border-t pt-4">
      <Button data-cancel className="px-3" onClick={close}>
        {t.cancel}
      </Button>
      <Button
        type="submit"
        disabled={disabled}
        className={action === "delete" ? "danger" : "primary"}
      >
        {t[action]}
      </Button>
    </div>
  );
}
export function Toast({ message, type = "info", dismiss }) {
  const { t } = usePreferences();
  const Icon = {
    info: Info,
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
  }[type];
  useEffect(() => {
    const timer = setTimeout(dismiss, 4500);
    return () => clearTimeout(timer);
  }, [dismiss]);
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className="flex max-w-[min(90vw,25rem)] items-center gap-3 rounded-2xl border bg-card p-3 text-sm shadow-xl"
    >
      <Icon className="shrink-0 text-brand" />
      {t[message]}
      <Button aria-label={t.dismiss} onClick={dismiss}>
        <X size={18} />
      </Button>
    </div>
  );
}
export function useDialogs() {
  const [modal, set] = useState(null);
  return {
    modal,
    open: (mode, item) => set({ mode, item }),
    close: () => set(null),
  };
}
export function State({ kind, action }) {
  const { t } = usePreferences();
  if (kind === "loading")
    return (
      <div
        role="status"
        className="h-48 rounded-2xl bg-muted p-6 motion-safe:animate-pulse"
      >
        {t.loading}
      </div>
    );
  const [Icon, label, hint] = {
    emptyExpenses: [Receipt, "addExpense", "start"],
    emptyCategories: [Shapes, "addCategory", "start"],
    emptyAnalytics: [ChartPie, null, "tryPeriod"],
    emptySearch: [Search, "clear"],
    error: [CircleAlert, "retry"],
  }[kind];
  return (
    <div
      className="grid justify-items-center gap-2 rounded-xl border border-dashed p-6 text-center"
      role={kind === "error" ? "alert" : undefined}
    >
      <Icon className="text-brand" />
      <h3 className="font-semibold">{t[kind]}</h3>
      {hint && <p className="sub">{t[hint]}</p>}
      {action && (
        <Button className="px-3 text-brand" onClick={action}>
          {t[label]}
        </Button>
      )}
    </div>
  );
}
