import MaskReveal from "@/components/MaskReveal";

interface Props {
  eyebrow?: string;
  quote: string;
}

/** Full-width pull quote block — design.md §1.8. */
export default function PhilosophyBlock({ eyebrow, quote }: Props) {
  return (
    <section className="py-[60px] pb-[160px] px-10 max-md:pb-16 max-md:px-5">
      <div className="max-w-content-narrow mx-auto">
        <div className="eyebrow opacity-50 mb-10">
          <MaskReveal>{eyebrow ?? "[PHILOSOPHY · 001]"}</MaskReveal>
        </div>
        <p className="serif text-[40px] leading-[1.1] tracking-[-0.02em] m-0 max-md:text-[20px]">
          <MaskReveal>{quote}</MaskReveal>
        </p>
      </div>
    </section>
  );
}
