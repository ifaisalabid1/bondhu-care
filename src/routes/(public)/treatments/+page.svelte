<script lang="ts">
  import FilterIcon from "@lucide/svelte/icons/filter";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import Pagination from "#lib/components/public/Pagination.svelte";
  import TreatmentCard from "#lib/components/public/TreatmentCard.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const hasFilters = $derived(Boolean(data.selectedSpecialty || data.page > 1));

  const seoMeta = $derived(
    buildSeoMeta({
      title: "Medical Treatments & Procedures in India",
      description:
        "Review clinical procedures, typical hospital stay durations, and recovery timelines across India's accredited hospitals—with 100% direct hospital billing.",
      pathname: "/treatments",
      noindex: hasFilters
    })
  );
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Treatments" }]}
      currentPathname="/treatments"
    />

    <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div class="max-w-3xl">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Clinical Procedures
        </span>
        <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
          Specialized Procedures &amp; Care Plans
        </h1>
        <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          Explore hospital stay durations, recovery timelines, and partner centers for every
          procedure. Request a personalized opinion with zero facilitation markup.
        </p>
      </div>

      <div
        class="border-terracotta-border bg-terracotta-tint text-oxford inline-flex items-center gap-2 self-start rounded-xl border px-4 py-2.5 text-xs font-semibold lg:self-end"
      >
        <ShieldCheckIcon class="text-terracotta size-4" />
        <span>{data.total} {data.total === 1 ? "Procedure" : "Procedures"} Listed</span>
      </div>
    </div>

    <form
      method="GET"
      action={resolve("/treatments" as "/")}
      class="border-hairline bg-alabaster mt-8 flex flex-wrap items-end gap-3 rounded-2xl border p-4"
    >
      <div class="min-w-[240px] flex-1">
        <label for="treat-specialty" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Filter by Medical Specialty
        </label>
        <select
          id="treat-specialty"
          name="specialty"
          value={data.selectedSpecialty}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
          class="border-hairline text-ink focus:border-cobalt w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Specialties</option>
          {#each data.specialties as specialty (specialty.id)}
            <option value={specialty.slug}>{specialty.name}</option>
          {/each}
        </select>
      </div>

      <button
        type="submit"
        class="bg-oxford hover:bg-oxford-dark inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-semibold text-white transition-colors"
      >
        <FilterIcon class="size-4" />
        <span>Filter</span>
      </button>

      {#if data.selectedSpecialty}
        <a
          href={resolve("/treatments" as "/")}
          class="border-hairline text-ink-charcoal hover:border-cobalt hover:text-oxford rounded-xl border bg-white px-4 py-2 text-sm font-medium"
        >
          Reset
        </a>
      {/if}
    </form>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    {#if data.treatments.length > 0}
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.treatments as treatment (treatment.id)}
          <TreatmentCard
            name={treatment.name}
            slug={treatment.slug}
            shortDescription={treatment.shortDescription}
            specialtyName={treatment.specialtyName}
            typicalHospitalStay={treatment.typicalHospitalStay}
            typicalRecoveryTime={treatment.typicalRecoveryTime}
          />
        {/each}
      </div>

      <Pagination
        basePath="/treatments"
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        params={{ specialty: data.selectedSpecialty }}
      />
    {:else}
      <div class="border-hairline rounded-2xl border bg-white p-12 text-center">
        <StethoscopeIcon class="text-ink-muted mx-auto size-10 opacity-50" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          No treatments matched that filter
        </h2>
        <div class="mt-6">
          <a
            href={resolve("/treatments" as "/")}
            class="border-hairline text-oxford hover:border-cobalt rounded-xl border px-5 py-2.5 text-sm font-semibold"
          >
            View All Procedures
          </a>
        </div>
      </div>
    {/if}
  </div>
</section>
