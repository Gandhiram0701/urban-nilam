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
          [ROADMAP · {String(counts.All).padStart(2, "0")} STOPS]
        </div>
        <h1 className="serif text-[64px] leading-[0.9] tracking-[-0.035em] m-0 mb-6 max-md:text-[26px]">
          <MaskReveal>Drive the catalogue.</MaskReveal>
        </h1>
        <p className="font-body text-[18px] leading-[1.65] opacity-78 max-w-[560px] mb-10">
          Scroll to travel the road — each stop opens into a full writeup.
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="eyebrow rounded-pill cursor-pointer transition-colors px-5 py-[10px] tabular-nums"
              style={{
                fontSize: "12px",
                background: tab === t ? "#2A1F17" : "transparent",
                color: tab === t ? "#F1EBDE" : "#2A1F17",
                border: `1px solid ${tab === t ? "#9A7043" : "rgba(42,31,23,0.2)"}`,
              }}
            >
              {t} [{String(counts[t]).padStart(2, "0")}]
            </button>
          ))}
        </div>
      </section>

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
    </>
  );
}
