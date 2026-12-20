import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { navigation } from "@/config/navigation";
import { Logo } from "../shared/logo";
import { Button } from "../ui/button";
export function Sidebar({ mobile = false, onNavigate }) {
  const { t, sidebar, choose } = usePreferences();
  const path = usePathname();
  const compact = !mobile && sidebar === "collapsed";
  const Toggle = compact ? PanelLeftOpen : PanelLeftClose;
  const label = compact ? t.expand : t.collapse;
  return (
    <div className="flex h-full flex-col gap-9 overflow-y-auto px-4 py-6">
      <Logo compact={compact} />
      <nav aria-label={t.nav} className="grid gap-2">
        {navigation.map(({ key, href, icon: Icon }) => (
          <Link
            key={key}
            href={href}
            title={t[key]}
            aria-label={t[key]}
            onClick={onNavigate}
            aria-current={href === path ? "page" : undefined}
            className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-muted aria-current:bg-highlight aria-current:font-bold aria-current:text-brand"
          >
            <Icon size={20} strokeWidth={href === path ? 2.6 : 1.8} />
            {!compact && t[key]}
            {href === path && !compact && (
              <span className="ms-auto size-1.5 rounded-full bg-current" />
            )}
          </Link>
        ))}
      </nav>
      {!mobile && (
        <div className="mt-auto border-t pt-4">
          <Button
            className="w-full text-muted-foreground"
            aria-label={label}
            title={label}
            aria-expanded={!compact}
            onClick={() =>
              choose("sidebar", compact ? "expanded" : "collapsed")
            }
          >
            <Toggle className="rtl:rotate-180" size={19} />
            {!compact && label}
          </Button>
        </div>
      )}
    </div>
  );
}
