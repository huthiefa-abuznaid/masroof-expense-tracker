import {
  LayoutDashboard,
  ReceiptText,
  Shapes,
  ChartNoAxesCombined,
  Settings2,
} from "lucide-react";
export const navigation = [
  { key: "dashboard", href: "/", icon: LayoutDashboard },
  { key: "expenses", href: "/expenses", icon: ReceiptText },
  { key: "categories", href: "/categories", icon: Shapes },
  { key: "analytics", href: "/analytics", icon: ChartNoAxesCombined },
  { key: "settings", href: "/settings", icon: Settings2 },
];
