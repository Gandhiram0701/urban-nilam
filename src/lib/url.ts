/**
 * Client-safe URL helper. Images that reach client components are already
 * resolved to string URLs by the content layer's mappers, so this is just a
 * null-safe pass-through.
 *
 * Server components that need to build URLs from raw Sanity image refs should
 * call `urlForImage(ref).width(...).url()` from `@/sanity/image` directly.
 */
export function urlFor(image: unknown): string {
  if (!image) return "";
  if (typeof image === "string") return image;
  if (typeof image === "object" && image !== null) {
    const v = image as { asset?: { url?: string } };
    if (v.asset?.url) return v.asset.url;
  }
  return "";
}
