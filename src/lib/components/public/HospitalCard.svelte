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

  const imgSrc = $derived(mediaUrl(heroImageKey, { width: 640, height: 384, fit: "cover" }));
  const imgSrcSet = $derived(mediaSrcSet(heroImageKey, [400, 640, 960], { fit: "cover" }));
</script>

<article
  class="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-teal-300 hover:shadow-sm"
>
  <a href={resolve(`/hospitals/${slug}` as "/")} class="relative block aspect-16/10 bg-slate-100">
    {#if imgSrc}
      <img
        src={imgSrc}
        srcset={imgSrcSet}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 100vw"
        alt={name}
        loading="lazy"
        class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
      />
    {:else}
      <div class="flex h-full w-full items-center justify-center bg-teal-50/70 text-teal-700">
        <Building2Icon class="size-10 opacity-60" />
      </div>
    {/if}

    {#if accreditations.length > 0}
      <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
        {#each accreditations.slice(0, 3) as acc (acc)}
          <span
            class="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium text-teal-800 shadow-xs ring-1 ring-slate-200/80"
          >
            <ShieldCheckIcon class="size-3 text-teal-700" />
            {acc}
          </span>
        {/each}
      </div>
    {/if}
  </a>

  <div class="flex flex-1 flex-col justify-between gap-4 p-5">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-1.5 text-xs font-medium text-teal-700">
        <MapPinIcon class="size-3.5 shrink-0" />
        <span>{cityName}{cityState ? `, ${cityState}` : ""}</span>
      </div>

      <h3 class="text-lg font-semibold tracking-tight text-slate-900">
        <a
          href={resolve(`/hospitals/${slug}` as "/")}
          class="hover:text-teal-700 focus-visible:outline-none"
        >
          {name}
        </a>
      </h3>

      {#if tagline}
        <p class="line-clamp-2 text-sm leading-relaxed text-slate-600">{tagline}</p>
      {/if}
    </div>

    <div
      class="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"
    >
      <span>{bedCount ? `${bedCount}+ beds` : "Tertiary care partner"}</span>
      <a
        href={resolve(`/get-opinion?hospital=${slug}` as "/")}
        class="font-medium text-teal-700 hover:text-teal-800"
      >
        Request Opinion ->
      </a>
    </div>
  </div>
</article>
