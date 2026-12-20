"use client";
import {
  createContext,
  useContext,
  useReducer,
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
  useMemo,
} from "react";
import { categories as defaults, calendar } from "@/data/preview";
import {
  load,
  persist,
  financeReducer,
  empty,
} from "@/lib/finance-storage";
import { queryExpenses } from "@/lib/finance";
import { usePreferences } from "@/hooks/use-preferences";
import { Button } from "@/components/ui/button";
import { State, Toast } from "@/components/shared/preview";
const Finance = createContext(null);
export const useFinance = () => useContext(Finance);
function subscribe(fn) {
  const timer = setInterval(fn, 15000);
  window.addEventListener("focus", fn);
  return () => {
    clearInterval(timer);
    window.removeEventListener("focus", fn);
  };
}
function reduce(state, action) {
  return action.snapshot ?? financeReducer(state, action);
}
export function FinanceProvider({ children }) {
  const { t, density } = usePreferences();
  const today = useSyncExternalStore(
    subscribe,
    () => calendar(),
    () => null,
  );
  const [data, dispatch] = useReducer(reduce, null);
  const current = useRef(null),
    raw = useRef(null),
    pending = useRef(new Map());
  const [problem, warn] = useState(null),
    [notice, notify] = useState(null),
    [undos, setUndos] = useState([]);
  function restore() {
    const result = load();
    warn(result.error);
    if (result.data) {
      raw.current = result.raw;
      current.current = result.data;
      dispatch({ snapshot: result.data });
    } else if (result.error === "unavailable") {
      raw.current = null;
      current.current = empty;
      dispatch({ snapshot: empty });
    }
    return !!result.data;
  }
  useLayoutEffect(() => {
    function init() {
      restore();
    }
    init();
  }, []);
  useEffect(() => {
    const map = pending.current;
    return () => {
      map.forEach((x) => clearTimeout(x.timer));
      map.clear();
    };
  }, []);
  const categories = useMemo(
    () => [...defaults, ...(data?.customCategories ?? [])],
    [data?.customCategories],
  );
  const items = useMemo(
    () => (data ? queryExpenses(data.expenses, categories, today) : []),
    [data, categories, today],
  );
  function save() {
    if (!current.current) return false;
    const result = persist(current.current, raw.current);
    warn(result.error);
    if (!result.error) raw.current = result.raw;
    return !result.error;
  }
  function remove(id) {
    clearTimeout(pending.current.get(id)?.timer);
    pending.current.delete(id);
    setUndos((list) => list.filter((x) => x.id !== id));
  }
  function undo(id) {
    const entry = pending.current.get(id);
    if (!entry) return;
    remove(id);
    if (new Date().getTime() >= entry.until) return;
    const item = entry.item;
    commit("restoreExpense", {
      ...item,
      categoryId: [...defaults, ...current.current.customCategories].some(
        (c) => c.id === item.categoryId,
      )
        ? item.categoryId
        : "other",
    });
  }
  function commit(mode, fields) {
    if (problem === "corrupt") {
      notify("corrupt");
      return false;
    }
    if (!current.current) return false;
    const now = new Date().toISOString();
    const item = mode.startsWith("add")
      ? { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
      : fields;
    const action = { mode, item, now, today: calendar() };
    const next = financeReducer(current.current, action);
    if (next === current.current) {
      notify("invalidRecord");
      return false;
    }
    current.current = next;
    dispatch(action);
    const saved = save();
    notify(saved ? mode + "Done" : null);
    if (mode === "deleteExpense") {
      const { id, title } = item;
      const timer = setTimeout(() => remove(id), 5000);
      pending.current.set(id, { item, timer, until: new Date().getTime() + 5000 });
      setUndos((list) => [...list, { id, title }]);
      notify(null);
    }
    return true;
  }
  return (
    <Finance.Provider value={{ items, today, categories, commit }}>
      {problem && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-amber-100 p-4 text-amber-950"
        >
          {t[problem]}{" "}
          <Button
            onClick={() => {
              if (data ? save() : restore()) notify("retried");
            }}
          >
            {t.retry}
          </Button>
        </div>
      )}
      {data && today ? (
        <div data-density={density}>{children}</div>
      ) : (
        !problem && <State kind="loading" />
      )}
      <div className="fixed end-4 bottom-4 z-50 grid max-h-[45vh] max-w-[90vw] gap-2 overflow-auto">
        {notice && (
          <Toast
            key={notice}
            message={notice}
            type={notice === "invalidRecord" ? "error" : "success"}
            dismiss={() => notify(null)}
          />
        )}
        {undos.map((x) => (
          <div
            role="status"
            key={x.id}
            className="flex items-center gap-2 rounded-xl border bg-card p-3 text-sm shadow"
          >
            <span className="truncate">
              {t.deleted} · {x.title}
            </span>
            <Button className="primary" onClick={() => undo(x.id)}>
              {t.undo}
            </Button>
          </div>
        ))}
      </div>
    </Finance.Provider>
  );
}
