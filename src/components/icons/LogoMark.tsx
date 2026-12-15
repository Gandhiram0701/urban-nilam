import Image from "next/image";

export type LogoVariant = "dark" | "ivory" | "brass";

interface Props {
  width?: number;
  height?: number;
  className?: string;
  title?: string;
  /** Pick the variant to match the backdrop. Defaults to "dark" (black). */
  variant?: LogoVariant;
}

const SRC: Record<LogoVariant, string> = {
  dark: "/brand/mark-dark.png",
  ivory: "/brand/mark-ivory.png",
  brass: "/brand/mark-brass.png",
};

/**
 * Urban Nilam brand mark. Renders the designer-supplied raster at the
 * requested pixel dimensions. Three colour variants ship to cover dark,
 * ivory and brass backdrops.
 */
export default function LogoMark({
  width = 28,
  height = 27,
  className,
  title,
  variant = "dark",
}: Props) {
  return (
    <Image
      src={SRC[variant]}
      width={width}
      height={height}
      alt={title ?? ""}
      role={title ? "img" : "presentation"}
      aria-label={title}
      className={className}
      priority
    />
  );
}
