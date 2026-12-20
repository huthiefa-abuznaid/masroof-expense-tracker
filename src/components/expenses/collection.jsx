import { Eye, Pencil, Trash2, Ellipsis } from "lucide-react";
import { useFinance } from "@/context/finance-context";
import { Badge, State, useFormat } from "../shared/preview";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
function Actions({ item, open, recent, cards }) {
  const { t } = useFormat();
  const buttons = [
    ["details", Eye],
    ["editExpense", Pencil],
    ["deleteExpense", Trash2],
  ]
    .slice(0, recent ? 1 : 3)
    .map(([mode, Icon]) => {
      const label = mode === "deleteExpense" ? t.delete : t[mode];
      return (
        <Button
          key={mode}
          title={label}
          aria-label={label + " · " + item.title}
          onClick={(e) => {
            const menu = e.currentTarget.closest("details");
            if (menu) {
              menu.open = false;
              menu.firstChild.focus();
            }
            open(mode, item);
          }}
          className={
            mode === "deleteExpense" ? "text-red-700 dark:text-red-300" : ""
          }
        >
          <Icon size={17} />
          {cards && label}
        </Button>
      );
    });
  if (!cards) return <div className="flex">{buttons}</div>;
  return (
    <details
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.firstChild.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false;
      }}
    >
      <summary
        aria-label={t.actions + " · " + item.title}
        className="grid size-11 cursor-pointer list-none place-items-center rounded-xl hover:bg-muted"
      >
        <Ellipsis size={19} />
      </summary>
      <div className="absolute end-0 bottom-full z-10 grid w-max rounded-xl border bg-card p-2 shadow-xl">
        {buttons}
      </div>
    </details>
  );
}
export function Collection({ items, open, cards = false, recent = false }) {
  const { t, money, date } = useFormat();
  const { categories } = useFinance();
  if (!items.length)
    return <State kind="emptyExpenses" action={() => open("addExpense")} />;
  const fields = ["title", "category", "date", "payment", "amount", "actions"];
  function cells(item) {
    return [
      <strong key="title">{item.title}</strong>,
      <Badge
        key="category"
        category={categories.find((c) => c.id === item.categoryId)}
      />,
      <time key="date" dateTime={item.date}>
        {date(item.date)}
      </time>,
      <span key="payment">{t[item.paymentMethod]}</span>,
      <bdi className="font-bold text-brand" key="amount">
        {money(item.amountMinor)}
      </bdi>,
      <Actions key="actions" {...{ open, item, cards, recent }} />,
    ];
  }
  if (cards)
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const [title, category, when, method, amount, actions] = cells(item);
          return (
            <Card
              key={item.id}
              className="expense-card flex min-w-0 flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                {category}
                {actions}
              </div>
              <h3>{title}</h3>
              {item.description && (
                <p className="sub line-clamp-2">{item.description}</p>
              )}
              <div className="mt-auto text-xl">{amount}</div>
              <div className="flex flex-wrap justify-between gap-2 border-t pt-3 text-sm text-muted-foreground">
                {when}
                {method}
              </div>
            </Card>
          );
        })}
      </div>
    );
  return (
    <Card className="@container p-0">
      <table aria-label={recent ? t.recent : t.expenses} className="ledger">
        <thead>
          <tr>
            {fields.map((key) => (
              <th scope="col" key={key}>
                {t[key]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {cells(item).map((cell, i) => (
                <td key={fields[i]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
