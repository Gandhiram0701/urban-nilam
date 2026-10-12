"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  delay?: number; // ms applied as animation-delay once visible
  className?: string;
  as?: "div" | "section" | "article" | "li" | "span";
}

/**
 * Viewport-triggered fade+translate (design.md §6.1 fadeUp).
 * Element starts invisible; `.animate-fade-up` class is added when it enters the
 * viewport (threshold 0.15) and the fadeUp keyframes play once.
 */
export default function FadeUp({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.style.animationDelay = delay ? `${delay}ms` : "";
            el.classList.add("animate-fade-up");
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return (
    <Tag
      // @ts-expect-error – generic ref callback accepts any element
      ref={ref}
      className={className}
      style={{ opacity: 0 }}
    >
      {children}
    </Tag>
  );
}
