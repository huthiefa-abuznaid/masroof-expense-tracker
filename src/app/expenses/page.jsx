"use client";
import { usePreferences } from "@/hooks/use-preferences";
import { queryExpenses } from "@/lib/finance";
import { Button } from "@/components/ui/button";

import { useState } from "react";
import {
  Heading,
  State,
  useFinance,
  useDialogs,
} from "@/components/shared/preview";
import { Collection } from "@/components/expenses/collection";
import { ExpenseDialogs } from "@/components/expenses/dialogs";
import { Toolbar } from "@/components/expenses/toolbar";
export default function Expenses() {
  const { items, today, categories } = useFinance();
  const controls = useDialogs();
  const { expenseView: view, choose, language, t } = usePreferences();
  const setView = (v) => choose("expenseView", v);
  const [query, setQuery] = useState(""),
    [active, apply] = useState({}),
    [sort, setSort] = useState("newest");
  const results = queryExpenses(
    items,
    categories,
    today,
    query,
    active,
    sort,
    language,
  );
  if (!today) return <State kind="loading" />;
  return (
    <div className="space-y-6">
      <Heading
        title="expenses"
        subtitle="expenseIntro"
        label="addExpense"
        add={() => controls.open("addExpense")}
      />
      <Toolbar
        {...{
          view,
          setView,
          query,
          setQuery,
          active,
          apply,
          sort,
          setSort,
          count: results.length,
        }}
      />
      {items.length && !results.length ? (
        <>
          <State kind="emptySearch" action={() => setQuery("")} />
          <Button onClick={() => apply({})}>{t.resetFilters}</Button>
        </>
      ) : (
        <Collection
          items={results}
          cards={view === "cards"}
          open={controls.open}
        />
      )}
      <ExpenseDialogs controls={controls} today={today} />
    </div>
  );
}
