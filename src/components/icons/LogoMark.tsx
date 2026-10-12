interface Props {
  width?: number;
  height?: number;
  className?: string;
  title?: string;
}

/** Urban Nilam geometric M mark — design.md §1. */
export default function LogoMark({
  width = 28,
  height = 24,
  className,
  title,
}: Props) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 104"
      fill="currentColor"
      className={className}
      role={title ? "img" : "presentation"}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path d="M60 0 L16 28 L0 20 L0 100 L18 100 L18 44 L36 44 L36 100 L48 100 L48 36 L60 28 L72 36 L72 100 L84 100 L84 44 L102 44 L102 100 L120 100 L120 20 L104 28 Z" />
    </svg>
  );
}
