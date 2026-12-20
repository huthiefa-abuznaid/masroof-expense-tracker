import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppShell from "@/components/layout/app-shell";
import { PreferencesProvider } from "@/context/preferences-context";
import Dashboard from "@/app/page";
export function mount(children = <Dashboard />) {
  const user = userEvent.setup();
  const { unmount } = render(
    <PreferencesProvider>
      <AppShell>{children}</AppShell>
    </PreferencesProvider>,
  );
  return {
    unmount,
    user,
    click: (name) => user.click(screen.getByRole("button", { name })),
  };
}
