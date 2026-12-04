<script lang="ts">
  import { serializeJsonLd, type JsonLdDocument } from "#lib/seo/jsonld.js";

  interface Props {
    schema: JsonLdDocument | JsonLdDocument[];
  }

  let { schema }: Props = $props();

  const jsonLdScript = $derived(
    `<script type="application/ld+json">${serializeJsonLd(schema)}</` + "script>"
  );
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- serializeJsonLd escapes `<` cleanly -->
  {@html jsonLdScript}
</svelte:head>
