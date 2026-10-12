"use client";

import { useState } from "react";
import type { Project } from "@/types";
import { urlFor } from "@/lib/content";

interface Props {
  project: Project;
}

/** Five-strip accordion gallery — design.md §3.6. */
export default function GalleryAccordion({ project: p }: Props) {
  const [active, setActive] = useState(0);
  // Fall back to the hero image repeated so Wave 2 has a usable gallery before uploads.
  const base = p.img;
  const strips =
    (p.galleryImages && p.galleryImages.length >= 5
      ? p.galleryImages.slice(0, 5)
      : Array.from({ length: 5 }, () => ({ src: base }))) ?? [];

  return (
    <div id="gallery" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[03 · GALLERY]</div>
      <div className="flex gap-[6px] h-[500px] max-md:h-[180px]">
        {strips.map((s, i) => {
          const isActive = active === i;
          return (
            <div
              key={i}
              className="relative rounded-xs overflow-hidden cursor-pointer"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              tabIndex={0}
              role="button"
              aria-label={`Gallery image ${i + 1}`}
              style={{
                flex: isActive ? 4 : 1,
                transition: "flex 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
                background: p.color,
              }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${urlFor((s as { src: string }).src ?? base)})` }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 50%, rgba(241,235,222,0.75) 100%)",
                }}
              />
              <span
                className="absolute top-[18px] left-[18px] eyebrow opacity-85 text-espresso"
                style={{ fontSize: "11px" }}
              >
                {String(i + 1).padStart(2, "0")} / 05
              </span>
              <span className="absolute bottom-5 left-5 right-5 serif text-[28px] leading-[1] tracking-[-0.02em] max-md:text-[16px]">
                {(s as { label?: string }).label ?? `Site view ${i + 1}`}
              </span>
            </div>
          );
        })}
      </div>
      <p className="font-body opacity-55 mt-5" style={{ fontSize: "13px" }}>
        — Hover a strip to expand. Replace with real photography via Sanity before launch.
      </p>
    </div>
  );
}
