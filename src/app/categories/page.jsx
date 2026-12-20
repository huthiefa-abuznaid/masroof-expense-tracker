"use client";
import { useState } from "react";
import { Pencil, Trash2, Check } from "lucide-react";
import {
  useDialogs,
  useFormat,
  useFinance,
  State,
  Heading,
  Badge,
  Dialog,
  Footer,
  icons,
} from "@/components/shared/preview";
import { breakdown, categoryError } from "@/lib/finance";
import { colors } from "@/data/preview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
function Picker({ label, value, change }) {
  const { t } = useFormat();
  const palette = label === "color";
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{t[label]}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.keys(palette ? colors : icons).map((key) => {
          const Icon = icons[key];
          return (
            <Button
              key={key}
              aria-label={t[key]}
              title={t[key]}
              aria-pressed={value === key}
              className="relative border"
              onClick={() => change(key)}
            >
              {palette ? (
                <span
                  style={{ background: colors[key] }}
                  className="size-6 rounded-full"
                />
              ) : (
                <Icon size={18} />
              )}
              {value === key && (
                <Check
                  className="absolute end-0 top-0 rounded-full bg-card text-brand"
                  size={15}
                />
              )}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}
function CategoryForm({ item, close }) {
  const { t } = useFormat();
  const [name, setName] = useState(item?.name ?? "");
  const { categories, commit } = useFinance();
  const [error, warn] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  function submit(e) {
    e.preventDefault();
    if (submitting) return;
    const x = {
      id: item?.id,
      name: name.trim(),
      color,
      icon,
      isDefault: false,
      createdAt: item?.createdAt,
      updatedAt: item?.updatedAt,
    };
    const issue = categoryError(x, categories);
    warn(issue);
    if (issue) return e.currentTarget.querySelector("input").focus();
    setSubmitting(true);
    if (commit(item ? "editCategory" : "addCategory", x)) close();
    else setSubmitting(false);
  }
  const [color, setColor] = useState(item?.color ?? "emerald");
  const [icon, setIcon] = useState(item?.icon ?? "wallet");
  return (
    <form className="grid gap-4 text-sm" onSubmit={submit}>
      <label>
        {t.name}
        <input
          aria-invalid={!!error}
          aria-describedby={error ? "category-error" : undefined}
          value={name}
          placeholder={t.nameHint}
          onChange={(e) => setName(e.target.value)}
        />
        {error && (
          <span
            id="category-error"
            role="alert"
            className="text-red-700 dark:text-red-300"
          >
            {t[error]}
          </span>
        )}
      </label>
      <Picker label="color" value={color} change={setColor} />
      <Picker label="icon" value={icon} change={setIcon} />
      <div
        className="flex flex-wrap items-center gap-3 rounded-xl bg-muted p-3"
        aria-live="polite"
      >
        {t.appearance}
        <Badge category={{ color, icon }} name={name || t.nameHint} />
      </div>
      <Footer close={close} disabled={submitting} />
    </form>
  );
}
export default function Categories() {
  const { t, money, num } = useFormat();
  const { today, items, categories, commit } = useFinance();
  const { modal, open, close } = useDialogs();
  if (!today) return <State kind="loading" />;
  const data = breakdown(items, categories);
  const add = () => open("addCategory");
  const selected = modal?.item;
  return (
    <div className="space-y-6">
      <Heading
        title="categories"
        subtitle="categoryIntro"
        add={add}
        label="addCategory"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((c) => (
          <Card key={c.id}>
            <article className="space-y-4" aria-label={c.name ?? t[c.id]}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3>
                  <Badge category={c} />
                </h3>
                <span className="rounded-full bg-muted px-2 py-1 text-xs">
                  {c.isDefault ? t.defaultCategory : t.customLabel}
                </span>
              </div>
              <strong className="block text-xl">{money(c.value)}</strong>
              <div className="flex flex-wrap items-center justify-between border-t pt-2">
                <span className="sub">
                  {t.transactions} · {num(c.count)}
                </span>
                {c.isDefault ? (
                  <span className="sub">{t.protected}</span>
                ) : (
                  <div>
                    <Button
                      aria-label={t.edit + " · " + (c.name ?? t[c.id])}
                      title={t.edit}
                      onClick={() => open("editCategory", c)}
                    >
                      <Pencil size={17} />
                    </Button>
                    <Button
                      aria-label={t.delete + " · " + (c.name ?? t[c.id])}
                      title={t.delete}
                      onClick={() => open("deleteCategory", c)}
                    >
                      <Trash2 size={17} />
                    </Button>
                  </div>
                )}
              </div>
            </article>
          </Card>
        ))}
      </div>
      {categories.length === 8 && <State kind="emptyCategories" action={add} />}
      {modal && (
        <Dialog title={t[modal.mode]} close={close}>
          {modal.mode === "deleteCategory" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (commit(modal.mode, selected)) close();
              }}
            >
              <Badge category={selected} />
              <p className="my-4">
                {t.transactions} · {num(selected.count)}
                <span className="ms-2">
                  · {money(selected.value)}
                </span>
              </p>
              <p className="sub mb-5">{t.reassign}</p>
              <Footer
                close={close}
                action="delete"
                disabled={selected.isDefault}
              />
            </form>
          ) : (
            <CategoryForm item={selected} close={close} />
          )}
        </Dialog>
      )}
    </div>
  );
}
