import { useFinance } from "@/context/finance-context";
import { useFormat } from "./preview";
export function Options({ list }) {
  const { t } = useFormat();
  const { categories } = useFinance();
  return list.map((key) => (
    <option key={key} value={key}>
      {t[key] ?? categories.find((c) => c.id === key)?.name}
    </option>
  ));
}
