import { categories, calendar } from "@/data/preview";
import { sum, expenseErrors, categoryError } from "./finance";
export const key = "masroof.finance.v1";
export const empty = { schemaVersion: 1, expenses: [], customCategories: [] };
const timestamp = (s) =>
  typeof s === "string" &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString() === s;
function check(ok) {
  if (!ok) throw new Error("invalidSnapshot");
}
export function validate(data, today = calendar()) {
  check(
    data?.schemaVersion === 1 &&
      Array.isArray(data.expenses) &&
      Array.isArray(data.customCategories) &&
      Object.keys(data).length === 3,
  );
  const cats = [...categories],
    ids = new Set(cats.map((c) => c.id));
  function record(x, count) {
    check(
      typeof x?.id === "string" &&
        x.id.length > 0 &&
        !ids.has(x.id) &&
        timestamp(x.createdAt) &&
        timestamp(x.updatedAt) &&
        x.updatedAt >= x.createdAt &&
        Object.keys(x).length === count,
    );
    ids.add(x.id);
  }
  for (const x of data.customCategories) {
    record(x, 7);
    check(x.isDefault === false && !categoryError(x, cats));
    cats.push(x);
  }
  for (const x of data.expenses) {
    record(x, 10);
    check(
      x.currency === "ILS" &&
        !Object.keys(expenseErrors(x, cats, today)).length,
    );
  }
  sum(data.expenses);
  return data;
}
export function load() {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { error: "unavailable" };
  }
  try {
    return { raw, data: raw === null ? empty : validate(JSON.parse(raw)) };
  } catch {
    return { error: "corrupt" };
  }
}
export function persist(data, expected) {
  try {
    if (localStorage.getItem(key) !== expected) return { error: "conflict" };
    const raw = JSON.stringify(data);
    localStorage.setItem(key, raw);
    return { raw };
  } catch (e) {
    return { error: e.name === "QuotaExceededError" ? "quota" : "writeError" };
  }
}
export function financeReducer(state, { mode, item, now, today }) {
  const { expenses, customCategories } = state;
  const cat = mode.endsWith("Category"),
    list = cat ? customCategories : expenses;
  const old = list.find((x) => x.id === item.id);
  if (mode.startsWith("add") || mode === "restoreExpense" ? old : !old)
    return state;
  if (categories.some((c) => c.id === item.id)) return state;
  const updated = old
    ? { ...item, createdAt: old.createdAt, updatedAt: now }
    : item;
  const next = mode.startsWith("delete")
    ? list.filter((x) => x !== old)
    : old
      ? list.map((x) => (x === old ? updated : x))
      : [...list, item];
  const data = cat
    ? {
        ...state,
        customCategories: next,
        expenses:
          mode === "deleteCategory"
            ? expenses.map((x) =>
                x.categoryId === item.id
                  ? { ...x, categoryId: "other", updatedAt: now }
                  : x,
              )
            : expenses,
      }
    : { ...state, expenses: next };
  try {
    return validate(data, today);
  } catch {
    return state;
  }
}
