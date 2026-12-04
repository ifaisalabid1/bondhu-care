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
  class="border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 transition-all"
>
  <div class="flex flex-col gap-2">
    {#if specialtyName}
      <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
        {specialtyName}
      </span>
    {/if}
    <h3 class="font-editorial text-oxford text-xl leading-snug font-semibold">
      <a href={resolve(`/treatments/${slug}` as "/")} class="hover:text-cobalt transition-colors">
        {name}
      </a>
    </h3>
    {#if shortDescription}
      <p class="text-ink-muted line-clamp-3 text-sm leading-relaxed">{shortDescription}</p>
    {/if}
  </div>

  <div class="border-hairline text-ink-charcoal flex flex-col gap-2 border-t pt-3.5 text-xs">
    {#if typicalHospitalStay || typicalRecoveryTime}
      <div class="text-ink-muted flex flex-wrap items-center gap-3">
        {#if typicalHospitalStay}
          <span class="inline-flex items-center gap-1">
            <ClockIcon class="text-terracotta size-3.5" />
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
        class="text-ink-charcoal hover:text-oxford font-medium"
      >
        Explore procedure
      </a>
      <a
        href={resolve(`/get-opinion?treatment=${slug}` as "/")}
        class="text-cobalt hover:text-oxford font-semibold"
      >
        Get Care Plan ->
      </a>
    </div>
  </div>
</article>
