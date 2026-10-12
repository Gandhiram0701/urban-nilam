import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  muted?: boolean;
  className?: string;
  as?: "span" | "div" | "p";
  size?: 11 | 12 | 14;
}

/** Uppercase caps-tracked label — design.md §3 .eyebrow class. */
export default function Eyebrow({
  children,
  muted,
  className,
  as: Tag = "div",
  size = 14,
}: Props) {
  const style = { fontSize: `${size}px` };
  return (
    <Tag
      className={`eyebrow ${muted ? "opacity-55" : ""} ${className ?? ""}`}
      style={style}
    >
      {children}
    </Tag>
  );
}
