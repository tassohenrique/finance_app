import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Chip({ active, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-ring",
        active
          ? "border-ink bg-ink text-canvas"
          : "border-border bg-canvas text-ink/80 hover:bg-subtle",
        className
      )}
      {...props}
    />
  );
}
