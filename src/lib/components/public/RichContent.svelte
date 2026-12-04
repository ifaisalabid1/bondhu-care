<script lang="ts">
  interface Props {
    html: string;
    class?: string;
  }

  let { html, class: className = "" }: Props = $props();
</script>

{#if html.trim().length > 0}
  <div
    class={`prose max-w-none prose-slate prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-slate-900 prose-a:text-teal-700 hover:prose-a:text-teal-800 ${className}`}
  >
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized server-side via sanitizeRichHtml -->
    {@html html}
  </div>
{/if}
