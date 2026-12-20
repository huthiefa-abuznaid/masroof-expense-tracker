import { cn } from "@/lib/utils";
export function Button({ className, type = "button", ...props }) {
  return (
    <button
      type={type}
      data-slot="button"
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold hover:bg-muted aria-pressed:bg-card aria-pressed:text-brand aria-pressed:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
