interface Props {
  text: string;
  className?: string;
}

/**
 * TextRoll — per-character hover flip (design.md §6.3).
 * Renders two stacked rows (visible + hidden-below) with per-character spans.
 * Stagger: 0.035s × charIndex applied as inline transition-delay.
 */
export default function TextRoll({ text, className }: Props) {
  const chars = text.split("");
  const render = (letter: string, i: number) => (
    <span
      key={i}
      className="ch"
      style={{ transitionDelay: `${(0.035 * i).toFixed(3)}s` }}
    >
      {letter === " " ? " " : letter}
    </span>
  );
  return (
    <span className={`textroll ${className ?? ""}`}>
      <span className="row a">{chars.map(render)}</span>
      <span className="row b" aria-hidden>
        {chars.map(render)}
      </span>
    </span>
  );
}
