"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Wallet,
  CalendarDays,
  ReceiptText,
  CalendarRange,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import {
  useFinance,
  useFormat,
  Heading,
  Dialog,
  Footer,
  State,
  useDialogs,
} from "../shared/preview";
import { reportFor, validRange } from "@/lib/finance";
import { Charts } from "../charts/financial-charts";
import { Collection } from "../expenses/collection";
import { Options } from "../shared/options";
import { periods, Range } from "../expenses/toolbar";
import { ExpenseDialogs } from "../expenses/dialogs";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
function Period({ period, change, report }) {
  const { t } = useFormat();
  const [draft, set] = useState(null);
  const invalid = draft && !validRange(draft, report.today);
  function close() {
    set(null);
  }
  function select(key) {
    if (key === "custom") set({ from: report.from, to: report.to });
    else change({ key });
  }
  return (
    <>
      <select
        aria-label={t.period}
        value={period.key}
        onChange={(e) => select(e.target.value)}
      >
        <Options list={periods} />
      </select>
      {period.key === "custom" && (
        <Button
          className="border"
          aria-label={t.custom}
          onClick={() => select("custom")}
        >
          <CalendarDays size={18} />
        </Button>
      )}
      {period.key !== "month" && (
        <Button
          aria-label={t.reset}
          title={t.reset}
          onClick={() => change({ key: "month" })}
        >
          <RotateCcw size={17} />
        </Button>
      )}
      {draft && (
        <Dialog title={t.custom} close={close}>
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (!invalid && draft.from && draft.to) {
                change({ key: "custom", ...draft });
                close();
              }
            }}
          >
            <Range
              values={draft}
              bind={(k) => ({
                required: true,
                onChange: (e) => set({ ...draft, [k]: e.target.value }),
              })}
            />
            {invalid && (
              <p
                className="col-span-full text-red-700 dark:text-red-300"
                role="alert"
              >
                {t.rangeError}
              </p>
            )}
            <Footer action="apply" close={close} disabled={!!invalid} />
          </form>
        </Dialog>
      )}
    </>
  );
}
function Statistics({ report, period }) {
  const { t, num, money } = useFormat();
  return (
    <section
      aria-label={t.overview}
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {[
        ["total", Wallet, money(report.allTime), "allTime"],
        ["month", CalendarDays, money(report.month), "month"],
        ["transactions", ReceiptText, num(report.transactions), period.key],
        ["average", CalendarRange, money(report.average), period.key],
      ].map(([label, Icon, value, scope]) => (
        <Card key={label} className="flex min-w-0 flex-col gap-2 p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              {t[label]}
            </h3>
            <span className="rounded-xl bg-highlight p-2 text-brand">
              <Icon size={19} />
            </span>
          </div>
          <strong className="mt-auto text-base sm:text-2xl">
            <bdi>{value}</bdi>
          </strong>
          <span className="text-xs text-muted-foreground">{t[scope]}</span>
        </Card>
      ))}
    </section>
  );
}
export default function Overview({ analytics = false }) {
  const { t } = useFormat();
  const { items, today, categories } = useFinance();
  const [period, change] = useState({ key: "month" });
  const controls = useDialogs();
  const report = useMemo(
    () => today && reportFor(items, today, period, categories),
    [items, today, period, categories],
  );
  if (!report) return <State kind="loading" />;
  return (
    <div className="space-y-6">
      <Heading
        title={analytics ? "analytics" : "welcome"}
        subtitle={analytics ? "analyticsIntro" : "intro"}
        label="addExpense"
        add={analytics ? null : () => controls.open("addExpense")}
      >
        <Period {...{ period, change, report }} />
      </Heading>
      {!analytics && <Statistics {...{ report, period }} />}
      <Charts report={report} analytics={analytics} />
      {!analytics && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>{t.recent}</h2>
            <Link
              href="/expenses"
              className="flex items-center gap-2 text-sm font-semibold text-brand"
            >
              {t.viewAll}
              <ArrowRight size={18} className="rtl:rotate-180" />
            </Link>
          </div>
          <Collection items={items.slice(0, 5)} recent open={controls.open} />
          <ExpenseDialogs controls={controls} today={today} />
        </>
      )}
    </div>
  );
}
