import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "./cx";

type Variant = "accent" | "outline" | "ink" | "ghost";
type Size = "sm" | "md" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  /** Contour d'accent sec : l'action éditoriale (Digest). */
  accent: "border border-accent text-accent hover:bg-accent hover:text-on-accent",
  outline: "border border-line text-fg hover:border-fg",
  /** Plein, encre : action principale d'une modale. */
  ink: "border border-fg bg-fg text-canvas hover:bg-fg/85",
  ghost: "text-fg-muted hover:bg-sunken hover:text-fg",
};
const sizes: Record<Size, string> = {
  sm: "h-8 gap-1.5 px-3 text-[13px]",
  md: "h-9 gap-2 px-4 text-sm",
  icon: "size-8 justify-center",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "outline", size = "sm", className, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-control font-medium transition-colors duration-150",
        "disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
