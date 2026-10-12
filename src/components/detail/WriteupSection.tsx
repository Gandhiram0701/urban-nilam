import type { Project } from "@/types";
import Writeup from "@/components/Writeup";

interface Props {
  project: Project;
}

/** Writeup section — design.md §3.10. Pull quote + Portable Text body. */
export default function WriteupSection({ project: p }: Props) {
  return (
    <div id="writeup" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[07 · THE WRITEUP]</div>
      <div className="max-w-writeup-max">
        {p.pullquote ? (
          <p className="serif italic text-[28px] leading-[1.3] opacity-75 m-0 mb-10 max-md:text-[20px]">
            &ldquo;{p.pullquote}&rdquo;
          </p>
        ) : null}
        <Writeup blocks={p.body} />
      </div>
    </div>
  );
}
