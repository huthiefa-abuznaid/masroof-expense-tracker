import {fixtures,seed} from "./records"
import {reportFor as preview} from "@/lib/finance"
import { test, expect } from "vitest";
import { screen, within, fireEvent } from "@testing-library/react";
import { mount } from "./render";
import {

  categories,
  methods,
  calendar,
} from "@/data/preview";
import { formatMinorUnits } from "@/lib/currency";
import { parseMoney, periodBounds, calendarDayCount } from "@/lib/finance";
import Analytics from "@/app/analytics/page";
import Settings from "@/app/settings/page";
import { State } from "@/components/shared/preview";
import { vi } from "vitest";
const today = "2026-03-01";
const items = fixtures(today);
test("twenty frozen expenses with stable ids, local days, categories and methods", () => {
  expect(items).toHaveLength(20);
  expect(new Set(items.map((e) => e.id)).size).toBe(20);
  expect(
    items.every(
      (e) =>
        Object.isFrozen(e) &&
        Number.isInteger(e.amountMinor) &&
        e.currency === "ILS",
    ),
  ).toBe(true);
  expect(new Set(items.map((e) => e.categoryId))).toEqual(
    new Set(categories.map((c) => c.id)),
  );
  expect(new Set(items.map((e) => e.paymentMethod))).toEqual(new Set(methods));
  expect(items[0].date).toBe(today);
  expect(items[2].date).toBe("2026-02-28");
  expect(fixtures(today)).toEqual(items);
});
test.each(["today", "week", "month", "year"])(
  "period %s reconciles chart and card amounts",
  (key) => {
    const r = preview(items, today, { key });
    expect(r.month).toBe(14925);
    expect(r.breakdown.reduce((n, c) => n + c.value, 0)).toBe(r.total);
    expect(r.trend.reduce((n, c) => n + c.value, 0)).toBe(r.total);
    expect(r.months).toHaveLength(6);
    expect(r.months.reduce((n, c) => n + c.value, 0)).toBe(r.allTime);
    expect(r.breakdown.reduce((n, c) => n + c.share, 0)).toBeCloseTo(1);
    expect(r.transactions).toBe(items.filter((e) => e.date >= r.from).length);
  },
);
test("empty preview never creates invalid percentages", () => {
  const r = preview([], today, { key: "month" });
  expect(r.average).toBe(0);
  expect(r.breakdown.every((c) => c.share === 0)).toBe(true);
});
test("dashboard shows five recent transactions, period switch, custom cancel and reset", async () => {
  seed();const { user, click } = mount();
  expect(screen.queryByText("Demo data")).toBeNull();
  expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
    "href",
    "/expenses",
  );
  expect(
    within(screen.getByRole("table", { name: "Recent expenses" })).getAllByRole(
      "row",
    ),
  ).toHaveLength(6);
  const period = screen.getByLabelText("Reporting period");
  expect(period).toHaveValue("month");
  await user.selectOptions(period, "today");
  expect(screen.getByText("2")).toBeVisible();
  await user.selectOptions(period, "custom");
  await click("Cancel");
  expect(period).toHaveValue("today");
  await click("Reset");
  expect(period).toHaveValue("month");
  await click("Add expense");
  expect(screen.getByRole("dialog")).toBeVisible();
});
test("analytics has three accessible charts, ranked values and empty range", async () => {
  const { user, click } = (seed(),mount(<Analytics />));
  for (const name of [
    "Category breakdown",
    "Monthly comparison",
    "Spending trend",
  ])
    expect(screen.getByRole("region", { name })).toBeVisible();
  expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
  const period = screen.getByLabelText("Reporting period");
  await user.selectOptions(period, "custom");
  for (const key of ["Start date", "End date"])
    fireEvent.change(screen.getByLabelText(key), {
      target: { value: "1990-01-01" },
    });
  await click("Apply");
  expect(screen.getAllByText("No spending in this period")).toHaveLength(3);
  await click(/Switch to Arabic/);
  expect(screen.getByText("توزيع الإنفاق")).toBeVisible();
  expect(document.documentElement.dir).toBe("rtl");
});
test("exact money parsing and calendar arithmetic", () => {
  expect(parseMoney("0.01")).toBe(1);
  expect(parseMoney("10.10")).toBe(1010);
  expect(parseMoney("١٠٫٢٥")).toBe(1025);
  expect(parseMoney("۱۰٫۵۰")).toBe(1050);
  expect(parseMoney("1,000")).toBeNull();
  expect(parseMoney("1e3")).toBeNull();
  expect(parseMoney("1000000.00")).toBe(100000000);
  expect(parseMoney("1000000.01")).toBeNull();
  expect(calendarDayCount("2026-03-07", "2026-03-09")).toBe(3);
  expect(periodBounds("2026-12-20", { key: "week" })).toEqual({
    from: "2026-12-19",
    to: "2026-12-20",
  });
});

test("daily average rounds fractional minor units half-up", () => {
  const records = [
    {
      id: "1",
      title: "A",
      amountMinor: 19975,
      currency: "ILS",
      categoryId: "other",
      date: "2026-12-19",
      description: "",
      paymentMethod: "cash",
      createdAt: "2026-12-19T10:00:00.000Z",
      updatedAt: "2026-12-19T10:00:00.000Z",
    },
  ];
  const report = preview(records, "2026-12-20", { key: "week" });
  expect(report.total).toBe(19975);
  expect(report.days).toBe(2);
  expect(report.average).toBe(9988);
});

test("settings persist all among display choices", async () => {
  const { user } = mount(<Settings />);
  for (const [label, value] of [
    ["Expense view", "cards"],
    ["Display density", "compact"],
    ["Sidebar", "collapsed"],
  ]) {
    const input = screen.getByLabelText(label);
    await user.selectOptions(input, value);
    expect(input).toHaveValue(value);
  }
  expect(Object.keys(localStorage)).toEqual(["masroof.preferences.expenseView","masroof.preferences.density","masroof.preferences.sidebar"]);
});
test.each(["emptyExpenses", "emptyCategories", "emptySearch", "error"])(
  "reusable %s action",
  async (kind) => {
    const action = vi.fn();
    const { user } = mount(<State kind={kind} action={action} />);
    await user.click(within(screen.getByRole("main")).getByRole("button"));
    expect(action).toHaveBeenCalledOnce();
  },
);
test("category totals and protected deletion", async () => {
  const { default: Categories } = await import("@/app/categories/page");
  seed();mount(<Categories />);
  expect(screen.getAllByRole("article")).toHaveLength(8);
  const rows = fixtures(calendar());
  const food = rows.filter((e) => e.categoryId === "food");
  const card = screen.getByRole("article", { name: "Food" });
  expect(card.querySelector("svg")).toBeTruthy();
  expect(card.querySelector("[style]").style.background).toBeTruthy();
  expect(card).toHaveTextContent("Transactions · " + food.length);
  expect(card).toHaveTextContent(
    formatMinorUnits(food.reduce((n, x) => n + x.amountMinor, 0)),
  );
expect(within(card).queryByRole("button")).toBeNull()
})