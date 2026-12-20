import { useRef } from "react";
import { Menu, X } from "lucide-react";
import { usePreferences } from "@/hooks/use-preferences";
import { Button } from "../ui/button";
import { Sidebar } from "./sidebar";
export function MobileNavigation() {
  const { t } = usePreferences();
  const drawer = useRef(null);
  function close() {
    drawer.current.close();
  }
  return (
    <div className="lg:hidden">
      <Button
        aria-label={t.menu}
        aria-haspopup="dialog"
        onClick={() => drawer.current.showModal()}
      >
        <Menu />
      </Button>
      <dialog
        ref={drawer}
        aria-label={t.nav}
        className="fixed inset-y-0 start-0 m-0 h-dvh max-h-none w-80 max-w-[94vw] bg-card text-foreground shadow-xl backdrop:bg-slate-950/45"
        onClick={(e) => {
          if (e.target === drawer.current) close();
        }}
      >
        <Button
          className="absolute end-2 top-5"
          aria-label={t.close}
          onClick={close}
        >
          <X size={20} />
        </Button>
        <Sidebar mobile onNavigate={close} />
      </dialog>
    </div>
  );
}
