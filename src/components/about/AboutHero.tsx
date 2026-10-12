import LogoMark from "@/components/icons/LogoMark";
import MaskReveal from "@/components/MaskReveal";

interface Props {
  services: string[];
  establishedLabel: string;
}

const HERO_IMG =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80";

/** About hero — design.md §4.1. Dark gradient overlay, ivory text. */
export default function AboutHero({ services, establishedLabel }: Props) {
  return (
    <section className="relative py-10 pt-14 px-10 max-md:px-5">
      <div className="max-w-content-max mx-auto">
        <div className="relative h-[640px] rounded-xl overflow-hidden max-md:h-[520px]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMG})` }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(42,31,23,0.35) 0%, rgba(42,31,23,0.55) 100%)",
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-between p-12 px-14 text-ivory max-md:p-6 max-md:px-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-[14px] text-ivory">
                <LogoMark width={32} height={28} />
                <span className="eyebrow opacity-85">[ABOUT · STUDIO]</span>
              </div>
              <span className="eyebrow opacity-85 tabular-nums max-md:hidden">
                {establishedLabel}
              </span>
            </div>
            <div className="grid grid-cols-[1.4fr_1fr] gap-[60px] items-end max-md:grid-cols-1 max-md:gap-5">
              <h1 className="serif text-[88px] leading-[0.9] tracking-[-0.04em] m-0 max-md:text-[32px]">
                <MaskReveal>Foundation</MaskReveal>
                <br />
                <MaskReveal delay={120}>
                  <span className="italic opacity-70">for generations.</span>
                </MaskReveal>
              </h1>
              <div>
                <div className="eyebrow opacity-75 mb-5">— WHAT WE DO</div>
                <div className="flex flex-col gap-1">
                  {services.map((s, i) => (
                    <div
                      key={s}
                      className="grid grid-cols-[40px_1fr] gap-3 py-3 items-baseline border-b border-ivory/20"
                    >
                      <span className="font-body opacity-60 tabular-nums tracking-[0.16em]" style={{ fontSize: "12px" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="serif text-[22px] tracking-[-0.01em]">
                        {s}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
