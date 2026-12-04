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
  }

  let { items, heading = "Frequently Asked Questions" }: Props = $props();
</script>

{#if items.length > 0}
  <section class="flex flex-col gap-4">
    <h2 class="text-2xl font-semibold tracking-tight text-slate-900">{heading}</h2>
    <div class="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {#each items as faq (faq.id)}
        <details class="group p-5">
          <summary
            class="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-slate-900 select-none"
          >
            <span>{faq.question}</span>
            <ChevronDownIcon
              class="size-5 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-teal-700"
            />
          </summary>
          <div class="prose prose-sm mt-3 max-w-none text-slate-600 prose-slate">
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized server-side via sanitizeRichHtml -->
            {@html faq.answerHtml}
          </div>
        </details>
      {/each}
    </div>
  </section>
{/if}
