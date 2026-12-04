<script lang="ts">
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import { SvelteURLSearchParams } from "svelte/reactivity";
  import { resolve } from "$app/paths";

  interface Props {
    basePath: string;
    page: number;
    pageSize: number;
    total: number;
    params?: Record<string, string | undefined>;
  }

  let { basePath, page, pageSize, total, params = {} }: Props = $props();

  const totalPages = $derived(Math.max(1, Math.ceil(total / Math.max(1, pageSize))));

  function buildHref(targetPage: number): string {
    const search = new SvelteURLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val && val.trim().length > 0) {
        search.set(key, val.trim());
      }
    }
    if (targetPage > 1) {
      search.set("page", String(targetPage));
    }
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }
</script>

{#if totalPages > 1}
  <nav
    aria-label="Pagination"
    class="mt-8 flex items-center justify-between border-t border-slate-200 pt-6"
  >
    <p class="text-sm text-slate-500">
      Page <span class="font-medium text-slate-900">{page}</span> of
      <span class="font-medium text-slate-900">{totalPages}</span>
    </p>

    <div class="flex items-center gap-2">
      {#if page > 1}
        <a
          href={resolve(buildHref(page - 1) as "/")}
          class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-teal-300 hover:text-teal-700"
        >
          <ChevronLeftIcon class="size-4" />
          Previous
        </a>
      {/if}

      {#if page < totalPages}
        <a
          href={resolve(buildHref(page + 1) as "/")}
          class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-teal-300 hover:text-teal-700"
        >
          Next
          <ChevronRightIcon class="size-4" />
        </a>
      {/if}
    </div>
  </nav>
{/if}
