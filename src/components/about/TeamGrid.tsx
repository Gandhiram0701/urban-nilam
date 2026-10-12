import type { TeamMember } from "@/types";

interface Props {
  team: TeamMember[];
}

/** Team grid — design.md §4.6. Placeholder slots preserved. */
export default function TeamGrid({ team }: Props) {
  // Guarantee four cards; fill with placeholder slots so the grid stays rhythmic.
  const slots: Array<TeamMember | null> = [...team];
  while (slots.length < 4) slots.push(null);
  const list = slots.slice(0, 4);

  return (
    <section className="px-10 py-[120px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <div className="flex items-baseline justify-between mb-14 max-md:flex-col max-md:gap-3">
        <h2 className="serif text-[44px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[22px]">
          The people, briefly.
        </h2>
        <span className="eyebrow opacity-55" style={{ fontSize: "12px" }}>
          — FULLER BIOS «CONFIRM»
        </span>
      </div>
      <div className="grid grid-cols-4 gap-[30px] max-md:grid-cols-2 max-md:gap-5 max-[480px]:grid-cols-1">
        {list.map((m, i) =>
          m ? (
            <div key={m.name} className="flex flex-col">
              <div
                className="relative aspect-[3/4] rounded-sm overflow-hidden mb-5"
                style={{ background: "#E9E1CE" }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="serif text-[72px] opacity-35 tabular-nums">
                    {m.initials}
                  </span>
                </div>
                {m.isFounder ? (
                  <span className="absolute top-3 left-3 eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-2 py-1" style={{ fontSize: "10px" }}>
                    [FOUNDER]
                  </span>
                ) : null}
              </div>
              <div className="serif text-[22px] leading-[1.1] tracking-[-0.01em]">{m.name}</div>
              <div className="font-body opacity-55 mt-1" style={{ fontSize: "13px" }}>
                {m.role}
              </div>
            </div>
          ) : (
            <div
              key={`placeholder-${i}`}
              className="aspect-[3/4] rounded-sm border border-dashed border-espresso/25 flex items-center justify-center p-6 text-center"
            >
              <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
                «CONFIRM»
                <br />
                Team bios coming
              </span>
            </div>
          )
        )}
      </div>
    </section>
  );
}
