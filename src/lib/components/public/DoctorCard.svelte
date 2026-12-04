<script lang="ts">
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import { mediaUrl } from "#lib/media.js";

  interface Props {
    name: string;
    slug: string;
    designation?: string | null;
    qualifications?: string | null;
    experienceYears?: number | null;
    primaryHospitalName?: string | null;
    cityName?: string | null;
    photoKey?: string | null;
  }

  let {
    name,
    slug,
    designation = null,
    qualifications = null,
    experienceYears = null,
    primaryHospitalName = null,
    cityName = null,
    photoKey = null
  }: Props = $props();

  const imgSrc = $derived(mediaUrl(photoKey, { width: 600, height: 750, fit: "cover" }));
</script>

<article
  class="group border-hairline hover:border-cobalt/40 flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:shadow-card"
>
  <a
    href={resolve(`/doctors/${slug}` as "/")}
    class="bg-slatemist relative block h-72 w-full overflow-hidden sm:h-80"
  >
    {#if imgSrc}
      <img
        src={imgSrc}
        alt={name}
        loading="lazy"
        class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
      />
    {:else}
      <div class="bg-slatemist text-oxford flex h-full w-full items-center justify-center">
        <StethoscopeIcon class="size-10 opacity-60" />
      </div>
    {/if}

    <div
      class="from-oxford-dark/85 via-oxford/15 absolute inset-0 bg-gradient-to-t to-transparent"
    ></div>

    <div class="absolute inset-x-4 bottom-3.5 flex flex-wrap items-center justify-between gap-2">
      <span
        class="text-oxford rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold shadow-xs"
      >
        {experienceYears != null ? `${experienceYears}+ Yrs Exp` : "Senior Specialist"}
      </span>
    </div>
  </a>

  <div class="flex flex-1 flex-col justify-between gap-4 p-5">
    <div class="space-y-2">
      <div>
        <h3 class="font-editorial text-oxford text-xl leading-snug font-bold">
          <a href={resolve(`/doctors/${slug}` as "/")} class="hover:text-cobalt transition-colors">
            {name}
          </a>
        </h3>
        {#if qualifications}
          <p class="text-cobalt mt-0.5 text-xs font-semibold">{qualifications}</p>
        {/if}
      </div>

      {#if designation}
        <p class="text-ink-charcoal text-xs font-semibold">{designation}</p>
      {/if}

      {#if primaryHospitalName}
        <p class="text-ink-muted flex items-start gap-1.5 pt-1 text-xs">
          <Building2Icon class="text-terracotta mt-0.5 size-3.5 shrink-0" />
          <span>
            {primaryHospitalName}{cityName ? `, ${cityName}` : ""}
          </span>
        </p>
      {/if}
    </div>

    <div class="border-hairline border-t pt-4">
      <a
        href={resolve(`/get-opinion?doctor=${slug}` as "/")}
        class="bg-oxford hover:bg-oxford-dark inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors sm:text-sm"
      >
        <span>Request Free Opinion</span>
        <span>-></span>
      </a>
    </div>
  </div>
</article>
