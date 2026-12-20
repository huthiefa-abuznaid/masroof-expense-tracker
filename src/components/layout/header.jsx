import { MobileNavigation } from "./mobile-navigation";
import { LanguageSwitcher, ThemeSwitcher } from "../shared/switchers";
export function Header({ title }) {
  return (
    <header className="flex flex-wrap items-center gap-2 border-b bg-card px-3 py-3 sm:px-7">
      <MobileNavigation />
      <h1 className="text-lg font-semibold max-sm:order-last max-sm:w-full max-sm:ps-2">
        {title}
      </h1>
      <div className="ms-auto flex items-center gap-2 sm:gap-4">
        <ThemeSwitcher />
        <LanguageSwitcher />
      </div>
    </header>
  );
}
