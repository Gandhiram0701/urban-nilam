import Link from "next/link";
import type { ReactNode, MouseEventHandler } from "react";

export type PillVariant =
  | "brass"
  | "outlined"
  | "dark-primary"
  | "dark-outlined"
  | "nav";
export type PillSize = "sm" | "md" | "lg" | "xl" | "xxl";

interface Props {
  variant?: PillVariant;
  size?: PillSize;
  href?: string;
  external?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  type?: "button" | "submit";
  ariaLabel?: string;
}

const SIZE: Record<PillSize, string> = {
  sm: "py-[10px] px-[22px] text-[12px]",
  md: "py-[14px] px-[24px] text-[14px]",
  lg: "py-[16px] px-[28px] text-[14px]",
  xl: "py-[18px] px-[32px] text-[14px]",
  xxl: "py-[20px] px-[32px] text-[14px]",
};

const VARIANT: Record<PillVariant, string> = {
  brass: "bg-brass text-ivory border border-transparent",
  outlined: "bg-transparent text-espresso border border-espresso/25",
  "dark-primary": "bg-ivory text-espresso border border-transparent",
  "dark-outlined": "bg-transparent text-ivory border border-ivory/30",
  nav: "bg-transparent text-espresso border border-espresso/30 hover:bg-brass hover:text-ivory transition-colors",
};

/**
 * Pill button — design.md §5.1. Renders as <a>/<Link> when `href` is set,
 * otherwise as <button>. External links open in a new tab.
 */
export default function PillButton({
  variant = "brass",
  size = "md",
  href,
  external,
  onClick,
  icon,
  children,
  className,
  type = "button",
  ariaLabel,
}: Props) {
  const classes = `eyebrow inline-flex items-center justify-center gap-[10px] rounded-pill cursor-pointer whitespace-nowrap ${SIZE[size]} ${VARIANT[variant]} ${className ?? ""}`;

  const content = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          onClick={onClick as MouseEventHandler<HTMLAnchorElement>}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
        >
          {content}
        </a>
      );
    }
    return (
      <Link
        href={href}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement>}
        className={classes}
        aria-label={ariaLabel}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
      className={classes}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}
