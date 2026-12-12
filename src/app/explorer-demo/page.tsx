import { getFirstProjectWithLayout } from "@/lib/plotLayout";
import { CHOLA_FIXTURE } from "@/components/explorer/__fixtures__/chola";
import { VEERAPANDI_FIXTURE } from "@/components/explorer/__fixtures__/veerapandi";
import ClientExplorer from "@/components/explorer/ClientExplorer";

// Reading ?fixture= makes this a per-request page under cacheComponents.
export const instant = false;

export const metadata = {
  title: "Plot explorer demo — Urban Nilam",
  description:
    "Interactive prototype of the PDF-driven plot explorer. Pick a project with an uploaded layout or use the built-in fixture.",
};

/**
 * Explorer demo page. Reads the first project whose plotLayout.extracted is
 * populated; falls back to the hand-authored Chola fixture so the demo
 * renders even when Sanity is unreachable or no project has been extracted
 * yet.
 */
type SearchParams = Promise<{ fixture?: string }>;

export default async function ExplorerDemoPage(props: { searchParams?: SearchParams }) {
  const params = (await props.searchParams) ?? {};
  const forced = params.fixture;
  const project = forced ? null : await getFirstProjectWithLayout().catch(() => null);
  const usingFixture = forced != null || !project?.plotLayout?.extracted?.plots?.length;
  const fixtureLayout = forced === "veerapandi" ? VEERAPANDI_FIXTURE : CHOLA_FIXTURE;
  const layout = usingFixture ? fixtureLayout : project!.plotLayout!.extracted!;
  const overrides = usingFixture ? [] : project?.plotLayout?.overrides ?? [];
  const statusLabels = {
    available: project?.plotLayout?.statusKey?.available ?? "Available",
    reserved: project?.plotLayout?.statusKey?.reserved ?? "Reserved",
    sold: project?.plotLayout?.statusKey?.sold ?? "Sold",
  };
  const attribution = project?.plotLayout?.attribution ?? "";

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Prototype</p>
        <h1 className="mt-1 text-3xl font-semibold text-stone-900">Plot explorer</h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Interactive 3D / 2D layout driven by the PDF uploaded to the project in Studio.
          Drag to orbit, hold <kbd className="rounded bg-stone-200 px-1">Ctrl</kbd> and scroll to zoom,
          and tap a plot to open its details. If no Sanity layout is available this demo
          falls back to a built-in fixture — the real content comes from the project doc{" "}
          {project ? <strong>{project.name}</strong> : "(none extracted yet)"}.
        </p>
        {usingFixture ? (
          <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            Using built-in fixture — upload a layout PDF to a project and run “Extract plots from PDF” in Studio.
          </p>
        ) : null}
      </header>
      <ClientExplorer
        layout={layout}
        overrides={overrides}
        attribution={attribution}
        statusLabels={statusLabels}
      />
    </main>
  );
}
