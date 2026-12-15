"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type PlotExplorerType from "./PlotExplorer";

const PlotExplorer = dynamic(() => import("./PlotExplorer"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[70vh] min-h-[480px] w-full place-items-center rounded-2xl bg-stone-100 text-sm text-stone-500">
      Loading 3D explorer…
    </div>
  ),
});

type Props = ComponentProps<typeof PlotExplorerType>;

export default function ClientExplorer(props: Props) {
  return <PlotExplorer {...props} />;
}
