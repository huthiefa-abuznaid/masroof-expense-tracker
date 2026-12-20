import { test, expect, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import { mount } from "./render";
const root = document.documentElement;
test("English and system are defaults", () => {
  mount();
  expect(root.lang).toBe("en");
  expect(root.dir).toBe("ltr");
  expect(screen.getByRole("button", { name: "System" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("language translates navigation, persists, restores and mirrors both ways", async () => {
  const { click, unmount } = mount();
  await click(/Switch to Arabic/);
  expect(root.lang).toBe("ar");
  expect(root.dir).toBe("rtl");
  expect(screen.getByRole("link", { name: "المصروفات" })).toBeVisible();
  expect(localStorage.getItem("masroof.preferences.language")).toBe("ar");
  unmount();
  const next = mount();
  expect(screen.getByText("مرحبًا بك في مصروف")).toBeVisible();
  await next.click(/English/);
  expect(root.dir).toBe("ltr");
  expect(screen.getByRole("link", { name: "Expenses" })).toBeVisible();
});
test("system updates and listener cleanup", async () => {
  const media = matchMedia();
  const spy = vi.spyOn(media, "removeEventListener");
  const { click, unmount } = mount();
  expect(root.dataset.theme).toBe("light");
  function set(matches) {
    act(() => {
      media.matches = matches;
      media.dispatchEvent(new Event("change"));
    });
  }
  set(true);
  expect(root.dataset.theme).toBe("dark");
  await click("Light");
  set(false);
  set(true);
  expect(root.dataset.theme).toBe("light");
  await click("System");
  expect(root.dataset.theme).toBe("dark");
  unmount();
  expect(spy).toHaveBeenCalledWith("change", expect.any(Function));
});
test("dark preference survives remount", async () => {
  const { click, unmount } = mount();
  await click("Dark");
  expect(localStorage.getItem("masroof.preferences.theme")).toBe("dark");
  unmount();
  mount();
  expect(root.dataset.theme).toBe("dark");
});
test("invalid storage falls back to defaults", () => {
  for (const k of ["language", "theme", "sidebar"])
    localStorage.setItem("masroof.preferences." + k, "invalid");
  mount();
  expect(root.lang).toBe("en");
  expect(screen.getByRole("button", { name: "System" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    screen.getByRole("button", { name: "Collapse sidebar" }),
  ).toBeVisible();
});
test.each(["denied", "quota"])(
  "preferences remain usable on %s",
  async (failure) => {
    const fail = () => {
      throw new DOMException(failure);
    };
    if (failure === "denied")
      vi.spyOn(window, "localStorage", "get").mockImplementation(fail);
    else vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);
    const { click } = mount();
    await click("Dark");
    await click(/Switch to Arabic/);
    expect(root.dir).toBe("rtl");
    expect(root.dataset.theme).toBe("dark");
    expect(screen.getByRole("status")).toHaveTextContent("تعذر");
  },
);
