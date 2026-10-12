import type { PortableTextBlock } from "@/types";

interface Props {
  blocks: PortableTextBlock[];
  className?: string;
}

/**
 * Portable Text renderer wrapper — design.md writeup block (18px DM Sans,
 * line-height 1.75, max-width 760px).
 *
 * Today: minimal paragraph renderer that reads text spans from PT blocks.
 * This covers every block the seed data produces (via `paragraphsToPortableText`).
 *
 * When Sanity goes live and bodies gain marks, lists, links, headings:
 *   swap this body to use `@portabletext/react`'s <PortableText /> with a
 *   `components` map (serializers for marks, blocks, lists, links). Interface
 *   does not change.
 */
export default function Writeup({ blocks, className }: Props) {
  if (!blocks?.length) return null;
  return (
    <div className={`max-w-[760px] ${className ?? ""}`}>
      {blocks.map((b, i) => {
        if (b._type !== "block") return null;
        const text = (b.children ?? [])
          .map((c) => c.text ?? "")
          .join("");
        if (!text) return null;
        return (
          <p
            key={b._key ?? i}
            className="font-body text-[18px] leading-[1.75] opacity-80 mb-5 last:mb-0"
          >
            {text}
          </p>
        );
      })}
    </div>
  );
}
