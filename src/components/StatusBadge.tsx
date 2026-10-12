interface Props {
  label: string;
  className?: string;
}

/** Frosted glass status pill — design.md §5.8. */
export default function StatusBadge({ label, className }: Props) {
  return (
    <span
      className={`eyebrow inline-flex items-center rounded-pill backdrop-blur-[6px] px-3 py-[6px] bg-ivory/85 text-[11px] ${className ?? ""}`}
    >
      {label}
    </span>
  );
}
