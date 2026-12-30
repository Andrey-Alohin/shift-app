import { cn } from "@/shared/utils";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";

const variantStyles: Record<Variant, string> = {
  primary: "bg-primary text-white enabled:hover:bg-primary/85",
  secondary:
    "bg-secondary text-foreground border border-border enabled:hover:bg-secondary/70",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
}

export function Button({
  variant,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center rounded-xl",
        "px-4 py-3 text-sm font-semibold",
        "transition-all cursor-pointer",
        "enabled:active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        variant && variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
