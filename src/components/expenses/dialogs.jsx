import { useFinance } from "@/context/finance-context";
import { parseMoney, expenseErrors } from "@/lib/finance";
import { useState } from "react";
import { methods } from "@/data/preview";
import { useFormat, Badge, Dialog, Footer } from "../shared/preview";
import { Button } from "../ui/button";
import { Options } from "../shared/options";
function ExpenseForm({ item, today, close }) {
  const { t } = useFormat();
  const [fields, set] = useState({
    title: item?.title ?? "",
    amount: item ? (item.amountMinor / 100).toFixed(2) : "",
    date: item?.date ?? today,
    category: item?.categoryId ?? "other",
    payment: item?.paymentMethod ?? "cash",
    description: item?.description ?? "",
  });
  const { categories, commit } = useFinance();
  const [errors, show] = useState({});
  const [submitting, setSubmitting] = useState(false);
  function submit(e) {
    e.preventDefault();
    if (submitting) return;
    const x = {
      ...item,
      title: fields.title.trim(),
      description: fields.description.trim(),
      amountMinor: parseMoney(fields.amount),
      currency: "ILS",
      date: fields.date,
      categoryId: fields.category,
      paymentMethod: fields.payment,
    };
    const issues = expenseErrors(x, categories, today);
    show(issues);
    const first = Object.keys(issues)[0];
    if (first) return e.currentTarget.elements.namedItem(first).focus();
    setSubmitting(true);
    if (commit(item ? "editExpense" : "addExpense", x)) close();
    else setSubmitting(false);
  }
  const bind = (key) => ({
    name: key,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? "error-" + key : undefined,
    value: fields[key],
    onChange: (e) => set({ ...fields, [key]: e.target.value }),
  });
  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <label className="col-span-full">
        {t.title} *
        <input required placeholder={t.titleHint} {...bind("title")} />
        {errors.title && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-title"
          >
            {t[errors.title]}
          </span>
        )}
      </label>
      <label>
        {t.amount} (₪) *
        <input
          dir="ltr"
          required
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          {...bind("amount")}
        />
        {errors.amount && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-amount"
          >
            {t[errors.amount]}
          </span>
        )}
      </label>
      <label>
        {t.category}
        <select {...bind("category")}>
          <Options list={categories.map((c) => c.id)} />
        </select>
        {errors.category && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-category"
          >
            {t[errors.category]}
          </span>
        )}
      </label>
      <label>
        {t.date}
        <input type="date" max={today} required {...bind("date")} />
        {errors.date && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-date"
          >
            {t[errors.date]}
          </span>
        )}
      </label>
      <label>
        {t.payment}
        <select {...bind("payment")}>
          <Options list={methods} />
        </select>
        {errors.payment && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-payment"
          >
            {t[errors.payment]}
          </span>
        )}
      </label>
      <label className="col-span-full">
        {t.description}
        <textarea rows={3} placeholder={t.notes} {...bind("description")} />
        {errors.description && (
          <span
            className="block text-red-700 dark:text-red-300"
            role="alert"
            id="error-description"
          >
            {t[errors.description]}
          </span>
        )}
      </label>
      <div aria-live="polite" className="col-span-full empty:hidden" />
      <Footer close={close} disabled={submitting} />
    </form>
  );
}
export function ExpenseDialogs({ controls, today }) {
  const { t, money, date, language } = useFormat();
  const { categories, commit } = useFinance();
  const { modal, open, close } = controls;
  if (!modal) return null;
  const { mode, item } = modal;
  return (
    <Dialog key={mode} title={t[mode]} close={close}>
      {mode === "details" ? (
        <>
          <Badge category={categories.find((c) => c.id === item.categoryId)} />
          <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
          <strong className="text-2xl text-brand">
            {money(item.amountMinor)}
          </strong>
          <dl className="my-5 divide-y">
            {Object.entries({
              date: date(item.date),
              payment: t[item.paymentMethod],
              description: item.description || t.noNotes,
              created: new Date(item.createdAt).toLocaleString(language),
              updated: new Date(item.updatedAt).toLocaleString(language),
            }).map(([key, value]) => (
              <div
                key={key}
                className="flex justify-between gap-4 py-2 text-sm"
              >
                <dt className="sub">{t[key]}</dt>
                <dd className="text-end">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex justify-end gap-2">
            <Button
              className="danger"
              onClick={() => open("deleteExpense", item)}
            >
              {t.delete}
            </Button>
            <Button
              className="primary"
              onClick={() => open("editExpense", item)}
            >
              {t.edit}
            </Button>
          </div>
        </>
      ) : mode === "deleteExpense" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (commit(mode, item)) close();
          }}
        >
          <h3 className="font-semibold">
            {item.title} · {money(item.amountMinor)}
          </h3>
          <p className="sub my-4">{t.warning}</p>
          <Footer close={close} action="delete" />
        </form>
      ) : (
        <ExpenseForm {...{ item, today, close }} />
      )}
    </Dialog>
  );
}
