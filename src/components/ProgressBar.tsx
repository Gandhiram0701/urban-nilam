interface Props {
  percentage: number; // 0..100
  transitionDuration?: "0.6s" | "1.2s";
  easing?: "ease" | "cubic";
  className?: string;
}

/** 3px brass fill bar — design.md §5.3. */
export default function ProgressBar({
  percentage,
  transitionDuration = "0.6s",
  easing = "ease",
  className,
}: Props) {
  const easingFn = easing === "cubic" ? "cubic-bezier(0.22, 1, 0.36, 1)" : "ease";
  const clamped = Math.max(0, Math.min(100, percentage));
  return (
    <div
      className={`relative h-[3px] bg-espresso/15 overflow-hidden ${className ?? ""}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="absolute left-0 top-0 bottom-0 bg-brass"
        style={{
          width: `${clamped}%`,
          transition: `width ${transitionDuration} ${easingFn}`,
        }}
      />
    </div>
  );
}
