import type { ReactNode } from "react";
import MaskReveal from "./MaskReveal";
import Eyebrow from "./Eyebrow";

interface Props {
  eyebrow?: string;
  /** "default" = muted small caps; "title" = bold, full-opacity, 16px. */
  eyebrowVariant?: "default" | "title";
  heading: string;
  italicPhrase?: string;
  body?: ReactNode;
  layout?: "two-col" | "centered";
  headingSize?: 40 | 44 | 56 | 64 | 72 | 88;
  className?: string;
}

const HEADING_PX: Record<number, string> = {
  40: "text-[40px] leading-[0.95] tracking-[-0.03em] max-md:text-[20px]",
  44: "text-[44px] leading-[0.95] tracking-[-0.03em] max-md:text-[22px]",
  56: "text-[56px] leading-[0.95] tracking-[-0.03em] max-md:text-[26px]",
  64: "text-[64px] leading-[0.9] tracking-[-0.035em] max-md:text-[26px]",
  72: "text-[72px] leading-[0.9] tracking-[-0.035em] max-md:text-[28px]",
  88: "text-[88px] leading-[0.9] tracking-[-0.04em] max-md:text-[32px]",
};

/**
 * Reusable eyebrow + heading + optional body (design.md §7.1 two-col pattern).
 */
export default function SectionHeader({
  eyebrow,
  eyebrowVariant = "default",
  heading,
  italicPhrase,
  body,
  layout = "two-col",
  headingSize = 44,
  className,
}: Props) {
  const eyebrowEl = eyebrow ? (
    eyebrowVariant === "title" ? (
      <Eyebrow className="mb-6 font-bold" size={14}>
        {eyebrow}
      </Eyebrow>
    ) : (
      <Eyebrow muted className="mb-6">
        {eyebrow}
      </Eyebrow>
    )
  ) : null;
  const headingEl = (
    <h2 className={`serif ${HEADING_PX[headingSize]} m-0`}>
      <MaskReveal>{heading}</MaskReveal>
      {italicPhrase ? (
        <>
          <br />
          <MaskReveal delay={150}>
            <span className="italic opacity-55">{italicPhrase}</span>
          </MaskReveal>
        </>
      ) : null}
    </h2>
  );

  if (layout === "centered") {
    return (
      <div className={`text-center max-w-[1200px] mx-auto ${className ?? ""}`}>
        {eyebrowEl}
        {headingEl}
        {body ? (
          <p className="font-body text-[18px] leading-[1.65] opacity-78 mt-6 mx-auto max-w-[560px]">
            {body}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-[1fr_2fr] gap-[100px] items-end mb-20 max-md:grid-cols-1 max-md:gap-9 max-md:mb-9 ${className ?? ""}`}
    >
      <div>
        {eyebrowEl}
        {headingEl}
      </div>
      {body ? (
        <p className="font-body text-[18px] leading-[1.7] opacity-78 max-w-[560px]">
          {body}
        </p>
      ) : null}
    </div>
  );
}
