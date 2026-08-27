import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-lg border border-border bg-canvas px-3 text-sm text-ink placeholder:text-muted focus-ring",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
