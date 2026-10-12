"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LogoMark from "./icons/LogoMark";

/**
 * Route-change overlay (design.md §6.0).
 * Fires a short dark-overlay + brass logo scale animation each time the
 * pathname changes. Non-blocking: pointer-events: none while running.
 *
 * Note: In the App Router we don't have router.events, so we trigger off
 * pathname. The route change is already complete when this runs; the
 * animation therefore plays over the newly-rendered content for 500ms,
 * giving the same perceptual effect as the prototype's `go()` call.
 */
export default function PageTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPhase("in");
    const t1 = window.setTimeout(() => setPhase("out"), 250);
    const t2 = window.setTimeout(() => setPhase("idle"), 500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname]);

  if (phase === "idle") return null;

  const cls = phase === "out" ? "page-transition out" : "page-transition active";
  return (
    <div className={cls} aria-hidden>
      <div className="pt-logo">
        <LogoMark width={60} height={52} className="text-brass" />
      </div>
    </div>
  );
}
