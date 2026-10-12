import MaskReveal from "@/components/MaskReveal";
import PillButton from "@/components/PillButton";

const COORD_BAR = [
  "[01] — Chennai",
  "[02] — Coimbatore",
  "[03] — Across TN",
  "N 11.02° · E 76.96°",
];

interface Props {
  foundedYear: number;
}

/** Home hero — design.md §1.2. */
export default function Hero({ foundedYear }: Props) {
  return (
    <section className="pt-[100px] pb-5 px-10 max-md:px-5 max-md:pt-14">
      <div className="max-w-content-max mx-auto">
        {/*
         * Coordinate bar. Design.md says ≤480 hidden; in practice the 4-col
         * grid also wraps badly between 481–768. Hide outright below 768 and
         * keep the clean editorial look on tablet+desktop.
         */}
        <div className="grid grid-cols-4 gap-10 border-b border-espresso/15 pb-5 mb-14 max-md:hidden">
          {COORD_BAR.map((label, i) => (
            <div
              key={label}
              className={`eyebrow opacity-50 ${i === COORD_BAR.length - 1 ? "text-right tabular-nums" : ""}`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-[1.4fr_1fr] gap-[60px] items-end mb-[100px] max-md:grid-cols-1 max-md:gap-6 max-md:mb-12">
          <h1 className="serif text-[72px] leading-[0.9] tracking-[-0.035em] m-0 max-md:text-[28px]">
            <MaskReveal>Land,</MaskReveal>
            <br />
            <MaskReveal delay={150}>
              <span className="italic opacity-55">considered.</span>
            </MaskReveal>
          </h1>
          <div className="pb-6">
            <div className="eyebrow opacity-50 mb-5">— TAMIL NADU · SINCE {foundedYear}</div>
            <p className="font-body text-[18px] leading-[1.65] opacity-78 max-w-[460px] m-0">
              Plotted developments across Coimbatore and Chennai. Every title read, every line
              drawn, before the first spade turns.
            </p>
            <div className="flex gap-[14px] mt-8 flex-wrap">
              <PillButton href="/projects" variant="brass" size="md">
                View Projects →
              </PillButton>
              <PillButton href="/contact" variant="outlined" size="md">
                Enquire on WhatsApp →
              </PillButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
