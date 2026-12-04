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

  const imgSrc = $derived(mediaUrl(photoKey, { width: 240, height: 240, fit: "cover" }));
</script>

<article
  class="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm"
>
  <div class="flex items-start gap-4">
    <a
      href={resolve(`/doctors/${slug}` as "/")}
      class="size-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-teal-50/60"
    >
      {#if imgSrc}
        <img src={imgSrc} alt={name} loading="lazy" class="h-full w-full object-cover" />
      {:else}
        <div class="flex h-full w-full items-center justify-center text-teal-700">
          <StethoscopeIcon class="size-6 opacity-70" />
        </div>
      {/if}
    </a>

    <div class="min-w-0 flex-1">
      <h3 class="text-base font-semibold tracking-tight text-slate-900">
        <a href={resolve(`/doctors/${slug}` as "/")} class="hover:text-teal-700">
          {name}
        </a>
      </h3>
      {#if designation}
        <p class="mt-0.5 text-sm font-medium text-teal-700">{designation}</p>
      {/if}
      {#if qualifications}
        <p class="mt-1 line-clamp-2 text-xs text-slate-500">{qualifications}</p>
      {/if}
    </div>
  </div>

  <div class="flex flex-col gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
    {#if primaryHospitalName}
      <div class="flex items-center gap-1.5">
        <Building2Icon class="size-3.5 shrink-0 text-slate-400" />
        <span class="truncate">
          {primaryHospitalName}{cityName ? ` • ${cityName}` : ""}
        </span>
      </div>
    {/if}

    <div class="flex items-center justify-between pt-1">
      <span class="text-slate-500">
        {experienceYears != null ? `${experienceYears}+ years experience` : "Senior Specialist"}
      </span>
      <a
        href={resolve(`/get-opinion?doctor=${slug}` as "/")}
        class="font-medium text-teal-700 hover:text-teal-800"
      >
        Consult ->
      </a>
    </div>
  </div>
</article>
