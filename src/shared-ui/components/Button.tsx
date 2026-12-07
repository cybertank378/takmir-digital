import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";

export type ButtonSize = "md" | "lg";

export interface ButtonProps extends Readonly<ButtonHTMLAttributes<HTMLButtonElement>> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
  readonly leftIcon?: ReactNode;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#16734f] text-white hover:bg-[#078447] focus-visible:ring-[#0b8c87] border border-transparent",
  secondary:
    "bg-[#064d36] text-white hover:bg-[#16734f] focus-visible:ring-[#0b8c87] border border-transparent",
  outline:
    "bg-white text-[#172b24] border border-[#e2e8f0] hover:bg-[#f4f7f5] focus-visible:ring-[#0b8c87]",
  danger:
    "bg-[#b91c1c] text-white hover:bg-[#991b1b] focus-visible:ring-[#b91c1c] border border-transparent",
  ghost:
    "bg-transparent text-[#172b24] hover:bg-[#eaf5ef] focus-visible:ring-[#0b8c87] border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-2 text-sm",
  lg: "min-h-12 px-5 py-2.5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  disabled,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled) || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {leftIcon}
      <span>{isLoading ? "Memproses..." : children}</span>
    </button>
  );
}
