<script lang="ts">
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";

  interface FaqItem {
    id: string;
    question: string;
    answerHtml: string;
  }

  interface Props {
    items: FaqItem[];
    heading?: string;
    eyebrow?: string;
    centered?: boolean;
  }

  let {
    items,
    heading = "Frequently Asked Questions",
    eyebrow = "Clarity & Transparency",
    centered = false
  }: Props = $props();
</script>

{#if items.length > 0}
  <div class="flex flex-col gap-6">
    {#if heading}
      <div class={centered ? "text-center" : ""}>
        {#if eyebrow}
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">{eyebrow}</span>
        {/if}
        <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
          {heading}
        </h2>
      </div>
    {/if}

    <div class="space-y-3">
      {#each items as faq, index (faq.id)}
        <details
          open={index === 0}
          class="group border-hairline bg-alabaster overflow-hidden rounded-2xl border transition-colors"
        >
          <summary
            class="hover:bg-slatemist/70 flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left select-none sm:px-6"
          >
            <span class="font-editorial text-oxford text-base font-semibold sm:text-lg">
              {faq.question}
            </span>
            <ChevronDownIcon
              class="text-terracotta size-5 shrink-0 transition-transform duration-300 group-open:rotate-180"
            />
          </summary>
          <div
            class="border-hairline text-ink-charcoal prose prose-sm max-w-none border-t px-5 pt-3.5 pb-5 leading-relaxed prose-slate sm:px-6"
          >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized server-side via sanitizeRichHtml -->
            {@html faq.answerHtml}
          </div>
        </details>
      {/each}
    </div>
  </div>
{/if}
