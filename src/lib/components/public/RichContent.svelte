<script lang="ts">
  interface Props {
    html: string;
    class?: string;
  }

  let { html, class: className = "" }: Props = $props();
</script>

{#if html.trim().length > 0}
  <div
    class={`prose-headings:text-oxford prose-a:text-cobalt hover:prose-a:text-oxford prose max-w-none prose-slate prose-headings:font-semibold prose-headings:tracking-tight ${className}`}
  >
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized server-side via sanitizeRichHtml -->
    {@html html}
  </div>
{/if}
