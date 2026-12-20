import {seed,stored} from "./records"
import { test, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import { mount } from "./render";
import Expenses from "@/app/expenses/page";

import { calendar } from "@/data/preview";
const show = () => {seed();return mount(<Expenses />)};
const dialog = () => within(screen.getByRole("dialog"));
const rows = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);
function unchanged() {
  expect(rows()).toHaveLength(20);
  expect(rows()[0]).toHaveTextContent("Weekly groceries");
  expect(stored().expenses).toHaveLength(20)
}
test("table and cards render identical titles, method, category, money and long text", async () => {
  const { click } = show();
  const names = rows().map((r) => r.querySelector("strong").textContent);
  expect(names.some((x) => x.length > 45)).toBe(true);
  for (const value of ["Food", "Card", "₪126.75"])
    expect(rows()[0]).toHaveTextContent(value);
  await click("Cards");
  expect(
    screen.getAllByRole("heading", { level: 3 }).map((a) => a.textContent),
  ).toEqual(names);
  await click("Table");
  unchanged();
});
test("add has six editable fields, cancel resets, invalid save preserves draft", async () => {
  const { click, user } = show();
  await click("Add expense");
  const field = (k) => dialog().getByLabelText(k);
  expect(field("Date")).toHaveValue(calendar());
  await user.type(field(/Title/), "New expense");
  await user.type(field(/Amount/), "12.50");
  expect(field(/Amount/)).toHaveValue("12.50");
  await user.selectOptions(field("Category"), "health");
  await user.selectOptions(field("Payment method"), "bank-transfer");
  await user.type(field("Description"), "test");
  await click("Cancel");
  await click("Add expense");
  expect(field(/Title/)).toHaveValue("");
  await user.type(field(/Title/), "Draft");
  await click("Save");
  expect(field(/Amount/)).toHaveFocus();expect(field(/Title/)).toHaveValue("Draft")
  unchanged();
});
test("details to edit prefill and cancel preserves and submit updates", async () => {
  const { user, click } = show();
  await click("Expense details · Weekly groceries");
  expect(screen.getByRole("dialog")).toHaveTextContent(
    "Vegetables and pantry staples",
  );
  await click("Edit");
  expect(dialog().getByLabelText(/Amount/)).toHaveValue("126.75");
  expect(dialog().getByLabelText("Category")).toHaveValue("food");
  expect(dialog().getByLabelText("Payment method")).toHaveValue("card");
  await user.clear(dialog().getByDisplayValue("Weekly groceries"));
  await click("Cancel");
  unchanged();
  await click("Edit expense · Weekly groceries");
  await user.type(dialog().getByLabelText(/Title/), " changed");
  await click("Save");
  expect(stored().expenses[0].title).toBe("Weekly groceries changed");
});
test("missing description and delete with undo", async () => {
  const { user, click } = show();
  await click("Expense details · Lunch");
  expect(dialog().getByText("No description")).toBeVisible();
  await click("Delete");
  expect(screen.getByRole("dialog")).toHaveTextContent("Lunch · ₪32.50");
  await click("Cancel");
  unchanged();
  await click("Delete · Lunch");
  await user.click(dialog().getByRole("button", { name: "Delete" }));
  expect(stored().expenses).toHaveLength(19);await click("Undo");
  unchanged();
});
