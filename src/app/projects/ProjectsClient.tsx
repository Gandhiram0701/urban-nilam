"use client";

import { useEffect, useMemo, useState } from "react";
import { getStatusGroup, type Project, type StatusGroup } from "@/types";
import RoadMap from "@/components/projects/RoadMap";
import MobileTimeline from "@/components/projects/MobileTimeline";
import CompletedView from "@/components/projects/CompletedView";
import OngoingView from "@/components/projects/OngoingView";
import PlannedView from "@/components/projects/PlannedView";
import FlatIndex from "@/components/projects/FlatIndex";
import MaskReveal from "@/components/MaskReveal";

type Tab = "All" | StatusGroup;
const TABS: Tab[] = ["All", "Completed", "Ongoing", "Planned"];

interface Props {
  initialProjects: Project[];
}

export default function ProjectsClient({ initialProjects }: Props) {
  const [tab, setTab] = useState<Tab>("All");

  const grouped = useMemo(() => {
    const completed: Project[] = [];
    const ongoing: Project[] = [];
    const planned: Project[] = [];
    initialProjects.forEach((p) => {
      const g = getStatusGroup(p.status);
      if (g === "Completed") completed.push(p);
      else if (g === "Ongoing") ongoing.push(p);
      else if (g === "Planned") planned.push(p);
    });
    return { completed, ongoing, planned };
  }, [initialProjects]);

  const counts: Record<Tab, number> = {
    All: initialProjects.length,
    Completed: grouped.completed.length,
    Ongoing: grouped.ongoing.length,
    Planned: grouped.planned.length,
  };

  const filtered = useMemo(() => {
    switch (tab) {
      case "Completed":
        return grouped.completed;
      case "Ongoing":
        return grouped.ongoing;
      case "Planned":
        return grouped.planned;
      default:
        return initialProjects;
    }
  }, [tab, grouped, initialProjects]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  return (
    <>
      <section className="px-10 pt-20 pb-10 max-w-content-max mx-auto max-md:px-5 max-md:pt-14">
        <div className="eyebrow opacity-55 mb-6">
          The road map · {counts.All} stops
        </div>
        <h1 className="serif text-[64px] leading-[0.9] tracking-[-0.035em] m-0 mb-6 max-md:text-[26px]">
          <MaskReveal>Drive the catalogue.</MaskReveal>
        </h1>
        <p className="font-body text-[18px] leading-[1.65] opacity-78 max-w-[560px] mb-10">
          Scroll to travel the road — each stop opens into a full writeup.
        </p>
        <div
          className="flex items-center gap-2 max-md:flex-nowrap max-md:overflow-x-auto max-md:-mx-5 max-md:px-5 max-md:pb-2 flex-wrap"
          style={{ scrollbarWidth: "none" }}
        >
          {TABS.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={active}
                className="eyebrow rounded-pill cursor-pointer transition-all px-5 min-h-[44px] inline-flex items-center gap-2 shrink-0"
                style={{
                  fontSize: "12px",
                  background: active ? "#2A1F17" : "transparent",
                  color: active ? "#F1EBDE" : "#2A1F17",
                  border: `1px solid ${active ? "#9A7043" : "rgba(42,31,23,0.2)"}`,
                  boxShadow: active ? "0 0 0 3px rgba(154,112,67,0.18)" : "none",
                }}
              >
                <span>{t}</span>
                <span
                  className="tabular-nums rounded-pill px-2"
                  style={{
                    fontSize: "11px",
                    background: active ? "#9A7043" : "rgba(42,31,23,0.08)",
                    color: active ? "#F1EBDE" : "inherit",
                  }}
                >
                  {counts[t]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div key={tab} className="animate-[ptIn_0.35s_ease-out]">
        {tab === "All" ? (
          <>
            <RoadMap projects={initialProjects.slice(0, 6)} />
            <MobileTimeline projects={initialProjects.slice(0, 6)} />
          </>
        ) : null}

        {tab === "Completed" ? <CompletedView projects={grouped.completed} /> : null}
        {tab === "Ongoing" ? <OngoingView projects={grouped.ongoing} /> : null}
        {tab === "Planned" ? <PlannedView projects={grouped.planned} /> : null}

        <FlatIndex projects={filtered} />
      </div>
    </>
  );
}
