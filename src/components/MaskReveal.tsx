"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  delay?: number; // ms applied as transition-delay on the inner span
  as?: "span" | "div" | "h1" | "h2" | "h3" | "p";
  className?: string;
}

/**
 * Mask reveal — design.md §6.2.
 * Wraps children in the standard `.mask-reveal` / `.mask-inner` pair and adds
 * the `.in` class when the element enters the viewport (threshold 0.15).
 */
export default function MaskReveal({
  children,
  delay = 0,
  as: Tag = "span",
  className,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // @ts-expect-error – generic ref callback works for every tag used here
      ref={ref}
      className={`mask-reveal ${className ?? ""}`}
    >
      <span
        className="mask-inner"
        style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      >
        {children}
      </span>
    </Tag>
  );
}
