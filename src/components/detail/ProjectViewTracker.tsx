"use client";

import { useEffect } from "react";
import { fireEvent } from "@/lib/analytics";

interface Props {
  slug: string;
  name: string;
}

/** Fires `project_view` once when the detail page mounts for `slug`. */
export default function ProjectViewTracker({ slug, name }: Props) {
  useEffect(() => {
    fireEvent("project_view", { slug, name });
  }, [slug, name]);
  return null;
}
