import { test, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import { mount } from "./render";
import Settings from "@/app/settings/page";
test("routes, current page and financial dashboard", () => {
  mount();
  const links = within(screen.getByRole("navigation")).getAllByRole("link");
  expect(links.map((l) => l.getAttribute("href"))).toEqual([
    "/",
    "/expenses",
    "/categories",
    "/analytics",
    "/settings",
  ]);
  expect(links[0]).toHaveAttribute("aria-current", "page");
  expect(
    within(
      screen.getByRole("region", { name: "Financial overview" }),
    ).getAllByRole("heading"),
  ).toHaveLength(4);
  expect(localStorage.length).toBe(0);
});
test("collapse persists without removing accessible links", async () => {
  const { click, unmount } = mount();
  await click("Collapse sidebar");
  expect(localStorage.getItem("masroof.preferences.sidebar")).toBe("collapsed");
  unmount();
  const next = mount();
  expect(screen.getByRole("link", { name: "Analytics" })).toBeVisible();
  await next.click("Expand sidebar");
  expect(
    screen.getByRole("button", { name: "Collapse sidebar" }),
  ).toHaveAttribute("aria-expanded", "true");
});
test("drawer can be opened and dismissed", async () => {
  const { click } = mount();
  await click("Open navigation");
  expect(within(screen.getByRole("dialog")).getAllByRole("link")).toHaveLength(
    5,
  );
  await click("Close navigation");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("settings use shared preferences and display fixed currency", async () => {
  const { user } = mount(<Settings />);
  const main = within(screen.getByRole("main"));
  expect(main.getByText(/ILS/)).toHaveTextContent("₪");
  await user.click(main.getByRole("button", { name: "Dark" }));
  expect(
    within(screen.getByRole("banner")).getByRole("button", { name: "Dark" }),
  ).toHaveAttribute("aria-pressed", "true");
  await user.click(main.getByRole("button", { name: "العربية" }));
  expect(main.getByText("العملة")).toBeVisible();
  expect(localStorage.getItem("masroof.preferences.language")).toBe("ar");
});
