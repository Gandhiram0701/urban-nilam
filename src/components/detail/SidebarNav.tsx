"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "inventory", label: "Live inventory" },
  { id: "gallery", label: "Gallery" },
  { id: "layout", label: "Layout" },
  { id: "amenities", label: "Amenities" },
  { id: "location", label: "Location" },
  { id: "writeup", label: "The writeup" },
  { id: "enquire", label: "Enquire" },
];

/** Sticky sidebar — design.md §3.3. Desktop only. IO tracks active section. */
export default function SidebarNav() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (!el) return;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) setActive(s.id);
          });
        },
        { rootMargin: "-110px 0px -60% 0px", threshold: 0 }
      );
      io.observe(el);
      observers.push(io);
    });
    return () => observers.forEach((io) => io.disconnect());
  }, []);

  return (
    <aside
      className="sticky self-start max-md:static"
      style={{ top: "110px" }}
    >
      <div className="eyebrow opacity-55 mb-6 max-md:hidden">[SECTIONS]</div>
      <ul className="flex flex-col gap-0 max-md:hidden">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="group flex items-center gap-4 py-2 transition-opacity"
                style={{ opacity: isActive ? 1 : 0.6 }}
              >
                <span
                  className="h-[2px] bg-brass transition-[width,opacity] duration-300"
                  style={{
                    width: isActive ? "64px" : "32px",
                    opacity: isActive ? 1 : 0.5,
                  }}
                />
                <span className="eyebrow" style={{ fontSize: "12px" }}>
                  {s.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
