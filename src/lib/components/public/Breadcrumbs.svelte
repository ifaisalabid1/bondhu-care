<script lang="ts">
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import { resolve } from "$app/paths";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import { buildBreadcrumbJsonLd } from "#lib/seo/jsonld.js";

  export interface BreadcrumbItem {
    label: string;
    href?: string;
  }

  interface Props {
    items: BreadcrumbItem[];
    currentPathname: string;
  }

  let { items, currentPathname }: Props = $props();

  const jsonLd = $derived(
    buildBreadcrumbJsonLd(
      items.map((item) => ({
        name: item.label,
        pathname: item.href ?? currentPathname
      }))
    )
  );
</script>

<JsonLd schema={jsonLd} />

<nav aria-label="Breadcrumb" class="mb-5">
  <ol class="text-ink-muted flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
    {#each items as item, idx (`${item.label}-${idx}`)}
      {@const isLast = idx === items.length - 1}
      <li class="inline-flex items-center gap-1.5">
        {#if idx > 0}
          <ChevronRightIcon class="size-3.5 text-slate-400" />
        {/if}

        {#if !isLast && item.href}
          <a
            href={resolve(item.href as "/")}
            class="text-ink-charcoal hover:text-cobalt font-medium transition-colors"
          >
            {item.label}
          </a>
        {:else}
          <span class="text-oxford font-semibold" aria-current={isLast ? "page" : undefined}>
            {item.label}
          </span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>
