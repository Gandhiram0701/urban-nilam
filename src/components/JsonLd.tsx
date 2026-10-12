import { jsonLdScript } from "@/lib/seo";

interface Props {
  data: unknown;
}

/**
 * Inlines a JSON-LD <script type="application/ld+json"> block.
 * Safe: content is JSON.stringify'd and `<` escaped to `<` so no HTML can
 * leak out of the string even if a CMS field contains a `</script>` sequence.
 */
export default function JsonLd({ data }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }}
    />
  );
}
