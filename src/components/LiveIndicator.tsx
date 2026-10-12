interface Props {
  size?: "sm" | "lg";
  className?: string;
}

/** Brass dot with pulse animation — design.md §5.5. */
export default function LiveIndicator({ size = "lg", className }: Props) {
  const dim = size === "lg" ? "w-2 h-2" : "w-[6px] h-[6px]";
  return (
    <span
      aria-hidden
      className={`inline-block rounded-pill bg-brass animate-pulse-brass ${dim} ${className ?? ""}`}
    />
  );
}
