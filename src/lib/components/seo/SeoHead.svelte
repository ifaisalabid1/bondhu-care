<script lang="ts">
  import { SITE_CONFIG } from "#lib/config/site.js";
  import type { ResolvedSeoMeta } from "#lib/seo/meta.js";

  interface Props {
    meta: ResolvedSeoMeta;
  }

  let { meta }: Props = $props();
</script>

<svelte:head>
  <title>{meta.title}</title>
  <meta name="description" content={meta.description} />
  <meta name="robots" content={meta.robots} />
  <link rel="canonical" href={meta.canonicalUrl} />

  <meta property="og:site_name" content={SITE_CONFIG.name} />
  <meta property="og:type" content={meta.type} />
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta property="og:url" content={meta.canonicalUrl} />
  {#if meta.imageUrl}
    <meta property="og:image" content={meta.imageUrl} />
  {/if}
  {#if meta.publishedTime}
    <meta property="article:published_time" content={meta.publishedTime} />
  {/if}
  {#if meta.modifiedTime}
    <meta property="article:modified_time" content={meta.modifiedTime} />
  {/if}

  <meta name="twitter:card" content={meta.imageUrl ? "summary_large_image" : "summary"} />
  <meta name="twitter:title" content={meta.title} />
  <meta name="twitter:description" content={meta.description} />
  {#if meta.imageUrl}
    <meta name="twitter:image" content={meta.imageUrl} />
  {/if}
</svelte:head>
