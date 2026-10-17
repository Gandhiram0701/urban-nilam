import { createImageUrlBuilder } from "@sanity/image-url";
import { sanityClient } from "./client";

const builder = createImageUrlBuilder(sanityClient);

/**
 * Build a Sanity image URL. Usage: urlForImage(ref).width(1600).url()
 *
 * `source` is typed as `unknown` because the exact `SanityImageSource` type
 * export path moved between versions of @sanity/image-url. The builder itself
 * accepts anything with an `asset` ref or `_type: "image"`, so we rely on
 * `isSanityImage` below for the shape check at call sites.
 */
export function urlForImage(source: unknown) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return builder.image(source as any);
}

/** Shape check: is this a Sanity image reference (vs. a plain string URL)? */
export function isSanityImage(
  value: unknown
): value is { asset?: unknown; _type?: string } {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if ("asset" in v) return true;
  if ("_type" in v && v._type === "image") return true;
  return false;
}
