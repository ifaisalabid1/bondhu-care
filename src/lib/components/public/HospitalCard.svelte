<script lang="ts">
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { resolve } from "$app/paths";
  import { mediaSrcSet, mediaUrl } from "#lib/media.js";

  interface Props {
    name: string;
    slug: string;
    tagline?: string | null;
    cityName: string;
    cityState?: string | null;
    accreditations?: string[];
    bedCount?: number | null;
    heroImageKey?: string | null;
  }

  let {
    name,
    slug,
    tagline = null,
    cityName,
    cityState = null,
    accreditations = [],
    bedCount = null,
    heroImageKey = null
  }: Props = $props();

  const imgSrc = $derived(mediaUrl(heroImageKey, { width: 800, height: 500, fit: "cover" }));
  const imgSrcSet = $derived(mediaSrcSet(heroImageKey, [400, 640, 960], { fit: "cover" }));
</script>

<article
  class="group border-hairline bg-alabaster hover:border-cobalt/40 hover:shadow-soft flex h-full flex-col overflow-hidden rounded-2xl border transition-all"
>
  <a
    href={resolve(`/hospitals/${slug}` as "/")}
    class="bg-slatemist relative block aspect-16/10 overflow-hidden"
  >
    {#if imgSrc}
      <img
        src={imgSrc}
        srcset={imgSrcSet}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 100vw"
        alt={name}
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    {:else}
      <div class="bg-slatemist text-oxford flex h-full w-full items-center justify-center">
        <Building2Icon class="size-10 opacity-50" />
      </div>
    {/if}

    {#if accreditations.length > 0}
      <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
        {#each accreditations.slice(0, 3) as acc (acc)}
          <span
            class="text-oxford inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold shadow-xs"
          >
            <ShieldCheckIcon class="text-terracotta size-3" />
            {acc} Accredited
          </span>
        {/each}
      </div>
    {/if}
  </a>

  <div class="flex flex-1 flex-col justify-between gap-4 bg-white p-5">
    <div class="flex flex-col gap-2">
      <div class="text-ink-muted flex items-center justify-between text-xs">
        <span class="text-cobalt inline-flex items-center gap-1 font-semibold">
          <MapPinIcon class="text-terracotta size-3.5 shrink-0" />
          <span>{cityName}{cityState ? `, ${cityState}` : ""}</span>
        </span>
        {#if bedCount}
          <span>{bedCount} Beds</span>
        {/if}
      </div>

      <h3 class="font-editorial text-oxford text-lg leading-snug font-semibold sm:text-xl">
        <a
          href={resolve(`/hospitals/${slug}` as "/")}
          class="hover:text-cobalt transition-colors focus-visible:outline-none"
        >
          {name}
        </a>
      </h3>

      {#if tagline}
        <p class="text-ink-muted line-clamp-2 text-xs leading-relaxed">{tagline}</p>
      {/if}
    </div>

    <div class="border-hairline flex items-center justify-between border-t pt-3.5 text-xs">
      <span class="text-ink-muted text-[11px] font-medium">Direct Hospital Billing</span>
      <a
        href={resolve(`/get-opinion?hospital=${slug}` as "/")}
        class="text-cobalt hover:text-oxford inline-flex items-center gap-1 font-semibold"
      >
        <span>Enquire</span>
        <span>-></span>
      </a>
    </div>
  </div>
</article>
