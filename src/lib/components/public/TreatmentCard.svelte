<script lang="ts">
  import ClockIcon from "@lucide/svelte/icons/clock";
  import { resolve } from "$app/paths";

  interface Props {
    name: string;
    slug: string;
    shortDescription?: string | null;
    specialtyName?: string | null;
    typicalHospitalStay?: string | null;
    typicalRecoveryTime?: string | null;
  }

  let {
    name,
    slug,
    shortDescription = null,
    specialtyName = null,
    typicalHospitalStay = null,
    typicalRecoveryTime = null
  }: Props = $props();
</script>

<article
  class="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm"
>
  <div class="flex flex-col gap-2">
    {#if specialtyName}
      <span class="text-xs font-medium tracking-wide text-teal-700 uppercase">
        {specialtyName}
      </span>
    {/if}
    <h3 class="text-lg font-semibold tracking-tight text-slate-900">
      <a href={resolve(`/treatments/${slug}` as "/")} class="hover:text-teal-700">
        {name}
      </a>
    </h3>
    {#if shortDescription}
      <p class="line-clamp-3 text-sm leading-relaxed text-slate-600">{shortDescription}</p>
    {/if}
  </div>

  <div class="flex flex-col gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
    {#if typicalHospitalStay || typicalRecoveryTime}
      <div class="flex flex-wrap items-center gap-3 text-slate-500">
        {#if typicalHospitalStay}
          <span class="inline-flex items-center gap-1">
            <ClockIcon class="size-3.5 text-teal-700" />
            Stay: {typicalHospitalStay}
          </span>
        {/if}
        {#if typicalRecoveryTime}
          <span>Recovery: {typicalRecoveryTime}</span>
        {/if}
      </div>
    {/if}

    <div class="flex items-center justify-between pt-1">
      <a
        href={resolve(`/treatments/${slug}` as "/")}
        class="font-medium text-slate-700 hover:text-teal-700"
      >
        Explore procedure
      </a>
      <a
        href={resolve(`/get-opinion?treatment=${slug}` as "/")}
        class="font-medium text-teal-700 hover:text-teal-800"
      >
        Get Care Plan ->
      </a>
    </div>
  </div>
</article>
