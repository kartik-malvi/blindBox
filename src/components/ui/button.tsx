import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full border px-5 py-3 text-sm font-semibold tracking-[0.18em] transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "border-gold/50 bg-gold text-ink shadow-glow hover:bg-[#ffd77c]",
        variant === "secondary" &&
          "border-white/10 bg-white/5 text-white hover:border-gold/30 hover:bg-white/10",
        variant === "ghost" &&
          "border-transparent bg-transparent text-smoke hover:border-white/10 hover:bg-white/5 hover:text-white",
        className
      )}
      type={type}
      {...props}
    />
  );
}
