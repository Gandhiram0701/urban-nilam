interface Props {
  text: string;
}

/**
 * Full-width infinite marquee — design.md §1.4.
 * Content duplicated 2× for a seamless 40s linear loop.
 * Space Grotesk 64px (20px mobile), suffix italic at 40% opacity.
 */
export default function MarqueeBand({ text }: Props) {
  const Phrase = () => (
    <div className="flex items-baseline shrink-0 gap-[60px] pr-[60px] whitespace-nowrap">
      <span className="serif text-[64px] leading-[1] tracking-[-0.03em] max-md:text-[20px]">
        {text}
      </span>
      <span className="serif italic opacity-40 text-[64px] leading-[1] tracking-[-0.03em] max-md:text-[20px]">
        — Urban Nilam
      </span>
    </div>
  );
  return (
    <section
      aria-label="Brand marquee"
      className="relative overflow-hidden border-t border-b border-espresso/8 py-[100px] mt-20 max-md:py-14 max-md:mt-9"
    >
      <div className="flex animate-marquee w-max">
        <Phrase />
        <Phrase />
      </div>
    </section>
  );
}
