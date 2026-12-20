"use client";
import { FinanceProvider } from "@/context/finance-context";

import { usePathname } from "next/navigation";
import { usePreferences } from "@/hooks/use-preferences";
import { navigation } from "@/config/navigation";
import { Header } from "./header";
import { Sidebar } from "./sidebar";
export default function AppShell({ children }) {
  const path = usePathname();
  const { sidebar, t } = usePreferences();
  const title =
    t[navigation.find((item) => item.href === path)?.key] ?? t.brand;
  return (
    <div className="flex min-h-dvh">
      <title>{t.brand + " | " + title}</title>
      <aside
        className={
          "sticky top-0 hidden h-dvh shrink-0 border-e bg-card transition-[width] lg:block " +
          (sidebar === "collapsed" ? "w-20" : "w-64")
        }
      >
        <Sidebar />
      </aside>
      <div className="min-w-0 flex-1">
        <Header title={title} />
        <main className="mx-auto max-w-7xl p-4 sm:p-7 xl:p-10">
          <FinanceProvider>{children}</FinanceProvider>
        </main>
      </div>
    </div>
  );
}
