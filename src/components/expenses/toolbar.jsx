import { invalidFilter } from "@/lib/finance";
import { useFinance } from "@/context/finance-context";
import { useState } from "react";
import { Search, SlidersHorizontal, Table2, LayoutGrid, X } from "lucide-react";
import { methods } from "@/data/preview";
import { Button } from "../ui/button";
import { Options } from "../shared/options";
import { Dialog, useFormat } from "../shared/preview";
export const periods = ["today", "week", "month", "year", "custom"];
export function Range({ values, bind }) {
  const { t } = useFormat();
  return ["from", "to"].map((k) => (
    <label key={k}>
      {t[k]}
      <input type="date" {...bind(k)} value={values[k] ?? ""} />
    </label>
  ));
}
function Filters({ active, apply }) {
  const { t, num } = useFormat();
  const { categories, today } = useFinance();
  const [draft, set] = useState(null);
  const issue = draft && invalidFilter(draft, today);
  const options = {
    category: ["allCategories", ...categories.map((c) => c.id)],
    date: ["allDates", ...periods],
    payment: ["allMethods", ...methods],
  };
  const count = ["category", "date", "payment", "min", "max"].filter(
    (k) => active[k] && active[k] !== options[k]?.[0],
  ).length;
  const bind = (k) => ({
    value: draft[k] ?? options[k]?.[0] ?? "",
    onChange: (e) => set({ ...draft, [k]: e.target.value }),
  });
  return (
    <>
      <Button className="border px-3" onClick={() => set(active)}>
        <SlidersHorizontal size={17} />
        {t.filters}
        {count > 0 && " (" + num(count) + ")"}
      </Button>
      {draft && (
        <Dialog title={t.filters} close={() => set(null)}>
          <form
            className="form-grid"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (issue) return;
              apply(draft);
              set(null);
            }}
          >
            {Object.entries(options).map(([key, list]) => (
              <label key={key}>
                {t[key]}
                <select {...bind(key)}>
                  <Options list={list} />
                </select>
              </label>
            ))}
            {draft.date === "custom" && <Range values={draft} bind={bind} />}
            {["min", "max"].map((k) => (
              <label key={k}>
                {t[k]} (₪)
                <input type="text" inputMode="decimal" {...bind(k)} />
              </label>
            ))}
            {issue && (
              <p
                className="col-span-full text-red-700 dark:text-red-300"
                role="alert"
              >
                {t[issue]}
              </p>
            )}
            <div className="col-span-full flex flex-wrap justify-between gap-2">
              <Button
                onClick={() => {
                  set({});
                  apply({});
                }}
              >
                {t.resetFilters}
              </Button>
              <Button type="submit" className="primary">
                {t.applyFilters}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
export function Toolbar({
  view,
  setView,
  count,
  query,
  setQuery,
  active,
  apply,
  sort,
  setSort,
}) {
  const { t, num } = useFormat();

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
      <div className="flex min-w-0 flex-[1_1_18rem] items-center gap-2 rounded-xl border ps-3">
        <Search size={18} />
        <input
          className="min-w-0 flex-1 border-0"
          aria-label={t.search}
          placeholder={t.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <Button aria-label={t.clear} onClick={() => setQuery("")}>
            <X size={16} />
          </Button>
        )}
      </div>
      <Filters {...{ active, apply }} />
      <select
        aria-label={t.sort}
        value={sort}
        onChange={(e) => setSort(e.target.value)}
      >
        <Options list={["newest", "oldest", "high", "low", "az", "za"]} />
      </select>
      <div
        role="group"
        aria-label={t.view}
        className="flex rounded-xl bg-muted p-1"
      >
        {Object.entries({ table: Table2, cards: LayoutGrid }).map(
          ([k, Icon]) => (
            <Button
              key={k}
              aria-pressed={view === k}
              title={t[k]}
              aria-label={t[k]}
              onClick={() => setView(k)}
            >
              <Icon size={18} />
            </Button>
          ),
        )}
      </div>
      <p className="sub w-full">
        <strong>
          {t.transactions} · {num(count)}
        </strong>{" "}
      </p>
    </div>
  );
}
