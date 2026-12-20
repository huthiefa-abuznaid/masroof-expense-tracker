import { calendar, shift, categories, colors, methods } from "@/data/preview";
import en from "@/i18n/en";
import ar from "@/i18n/ar";
export const normalize = (s) =>
  typeof s === "string" ? s.normalize("NFKC").trim().toLowerCase() : "";
export function parseMoney(s, filter = false) {
  if (typeof s !== "string") return null;
  const v = s
    .normalize("NFKC")
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace("٫", ".");
  if (!/^\d+(?:\.\d{1,2})?$/.test(v)) return null;
  const [whole, part = ""] = v.split(".");
  const n = Number(whole + part.padEnd(2, "0"));
  return Number.isSafeInteger(n) && n >= (filter ? 0 : 1) && n <= 100000000
    ? n
    : null;
}
export function sum(items) {
  return items.reduce((a, x) => {
    const v = a + x.amountMinor;
    if (
      !Number.isSafeInteger(v) ||
      !Number.isSafeInteger(x.amountMinor) ||
      x.amountMinor < 1 ||
      x.amountMinor > 100000000
    )
      throw new RangeError("Invalid amount");
    return v;
  }, 0);
}
export function validDate(s) {
  if (
    typeof s !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(s) ||
    s.startsWith("0000")
  )
    return false;
  const d = new Date(s + "T12:00:00");
  return calendar(d) === s;
}
export function periodBounds(today, p) {
  const start = {
    today,
    week: shift(
      today,
      -((new Date(today + "T12:00:00").getDay() + 1) % 7),
    ),
    month: today.slice(0, 7) + "-01",
    year: today.slice(0, 4) + "-01-01",
  };
  if (p.key === "custom")
    return { from: p.from, to: p.to > today ? today : p.to };
  if (p.key === "allDates" || p.key === "all") return { from: null, to: null };
  if (start[p.key]) return { from: start[p.key], to: today };
  return { from: null, to: null };
}
export function validRange(f, today) {
  return (
    validDate(f.from) && validDate(f.to) && f.from <= f.to && f.from <= today
  );
}
export function invalidFilter(f, today) {
  if (f.date === "custom" && !validRange(f, today)) return "rangeError";
  const min = f.min ? parseMoney(f.min, true) : 0,
    max = f.max ? parseMoney(f.max, true) : 100000000;
  if (min === null || max === null || min > max) return "amountRange";
}
const names = (c) => (c.isDefault ? [en[c.id], ar[c.id]] : [c.name]);
export function queryExpenses(
  items,
  cats,
  today,
  query = "",
  f = {},
  sort = "newest",
  language = "en",
) {
  const q = normalize(query);
  const { from, to } = periodBounds(today, { ...f, key: f.date });
  const min = f.min ? parseMoney(f.min, true) : 0,
    max = f.max ? parseMoney(f.max, true) : 100000000;
  const labels = new Map(cats.map((c) => [c.id, names(c)]));
  const compare = new Intl.Collator(language, { sensitivity: "base" }).compare;
  return items
    .filter(
      (x) =>
        !q ||
        [x.title, x.description, ...(labels.get(x.categoryId) ?? [])].some(
          (v) => normalize(v ?? "").includes(q),
        ),
    )
    .filter(
      (x) =>
        (!from || (x.date >= from && x.date <= to)) &&
        (!labels.has(f.category) || x.categoryId === f.category) &&
        (!methods.includes(f.payment) || x.paymentMethod === f.payment) &&
        x.amountMinor >= min &&
        x.amountMinor <= max,
    )
    .sort((a, b) => {
      const by = {
        newest: () => b.date.localeCompare(a.date),
        oldest: () => a.date.localeCompare(b.date),
        high: () => b.amountMinor - a.amountMinor,
        low: () => a.amountMinor - b.amountMinor,
        az: () => compare(a.title, b.title),
        za: () => compare(b.title, a.title),
      };
      return (
        by[sort]() ||
        b.createdAt.localeCompare(a.createdAt) ||
        a.id.localeCompare(b.id)
      );
    });
}
export function breakdown(items, cats) {
  const total = sum(items),
    groups = new Map(
      cats.map((c) => [
        c.id,
        { ...c, count: 0, value: 0, fill: colors[c.color] },
      ]),
    );
  for (const x of items) {
    const g = groups.get(x.categoryId);
    g.count++;
    g.value += x.amountMinor;
  }
  return Array.from(groups.values(), (g) => ({
    ...g,
    share: total ? g.value / total : 0,
  }));
}
function monthOffset(date, n) {
  const d = new Date(date + "T12:00:00");
  d.setMonth(d.getMonth() + n, 1);
  return calendar(d);
}
export function calendarDayCount(from, to) {
  if (!validDate(from) || !validDate(to) || from > to) return 0;
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const start = Date.UTC(fy, fm - 1, fd);
  const end = Date.UTC(ty, tm - 1, td);
  return Math.round((end - start) / 86400000) + 1;
}
export const elapsedCalendarDays = calendarDayCount;
export function reportFor(items, today, period, cats = categories) {
  const { from, to } = periodBounds(today, period);
  if (!from || !to || from > to) {
    const months = Array.from({ length: 6 }, (_, i) => {
      const date = monthOffset(today, i - 5);
      return {
        date,
        value: sum(items.filter((x) => x.date.startsWith(date.slice(0, 7)))),
      };
    });
    return {
      today,
      from: period.key === "custom" ? from : today,
      to,
      days: 0,
      total: 0,
      monthly: false,
      months,
      trend: [],
      breakdown: breakdown([], cats),
      top: [],
      allTime: sum(items),
      month: months[5]?.value ?? 0,
      transactions: 0,
      average: 0,
    };
  }
  const selected = items.filter((x) => x.date >= from && x.date <= to);
  const total = sum(selected),
    days = calendarDayCount(from, to);
  const monthly =
    period.key === "year" || (period.key === "custom" && days > 90);
  const groups = new Map();
  for (const x of selected) {
    const k = monthly ? x.date.slice(0, 7) + "-01" : x.date;
    groups.set(k, (groups.get(k) || 0) + x.amountMinor);
  }
  const trend = [];
  for (let date = monthly ? monthOffset(from, 0) : from; date <= to;) {
    trend.push({ date, value: groups.get(monthly ? date : date) || 0 });
    const next = monthly ? monthOffset(date, 1) : shift(date, 1);
    if (next <= date) break;
    date = next;
  }
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = monthOffset(today, i - 5);
    return {
      date,
      value: sum(items.filter((x) => x.date.startsWith(date.slice(0, 7)))),
    };
  });
  const parts = breakdown(selected, cats);
  const totalBig = BigInt(total);
  const daysBig = BigInt(days);
  const quotient = days > 0 ? totalBig / daysBig : 0n;
  const remainder = days > 0 ? totalBig % daysBig : 0n;
  const averageMinor =
    days > 0
      ? remainder * 2n >= daysBig
        ? quotient + 1n
        : quotient
      : 0n;
  return {
    today,
    from,
    to,
    days,
    total,
    monthly,
    months,
    trend,
    breakdown: parts,
    top: parts
      .filter((c) => c.value)
      .sort((a, b) => b.value - a.value || a.id.localeCompare(b.id))
      .slice(0, 5),
    allTime: sum(items),
    month: months[5].value,
    transactions: selected.length,
    average: Number(averageMinor),
  };
}
const text = (v, min, max) =>
  typeof v === "string" && v === v.trim() && v.length >= min && v.length <= max;
export function expenseErrors(x, cats, today) {
  const e = {};
  if (!text(x.title, 3, 100)) e.title = "badTitle";
  if (
    !Number.isSafeInteger(x.amountMinor) ||
    x.amountMinor < 1 ||
    x.amountMinor > 100000000
  )
    e.amount = "badAmount";
  if (!cats.some((c) => c.id === x.categoryId)) e.category = "badCategory";
  if (!validDate(x.date) || x.date > today) e.date = "badDate";
  if (!methods.includes(x.paymentMethod)) e.payment = "badMethod";
  if (
    x.description !== undefined &&
    x.description !== null &&
    !text(x.description, 0, 500)
  )
    e.description = "badNotes";
  return e;
}
const iconKeys =
  "wallet utensils car bag receipt heart cap game home plane coffee gift phone briefcase dots".split(
    " ",
  );
export function categoryError(x, cats) {
  if (
    typeof x.name !== "string" ||
    x.name !== x.name.trim() ||
    !text(x.name, 2, 50) ||
    /[<>]/.test(x.name)
  )
    return "badName";
  if (
    cats.some(
      (c) =>
        c.id !== x.id &&
        names(c).some((s) => normalize(s) === normalize(x.name)),
    )
  )
    return "duplicateName";
  if (
    !Object.hasOwn(colors, x.color) ||
    typeof x.color !== "string" ||
    !iconKeys.includes(x.icon)
  )
    return "badCategory";
}
