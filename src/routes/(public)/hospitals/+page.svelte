<script lang="ts">
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import FilterIcon from "@lucide/svelte/icons/filter";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import HospitalCard from "#lib/components/public/HospitalCard.svelte";
  import Pagination from "#lib/components/public/Pagination.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  const ACCREDITATIONS = ["JCI", "NABH", "NABL"] as const;

  let { data }: { data: PageData } = $props();

  const hasFilters = $derived(
    Boolean(
      data.filters.city || data.filters.specialty || data.filters.accreditation || data.page > 1
    )
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: "Accredited Partner Hospitals in India",
      description:
        "Browse JCI, NABH, and NABL accredited partner hospitals across Delhi NCR, Mumbai, Chennai, Bengaluru, Kolkata, and Hyderabad with 100% direct hospital billing.",
      pathname: "/hospitals",
      noindex: hasFilters
    })
  );
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Hospitals" }]}
      currentPathname="/hospitals"
    />

    <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div class="max-w-3xl">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Accredited Partner Network
        </span>
        <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
          JCI &amp; NABH Accredited Hospitals in India
        </h1>
        <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          Compare quaternary multi-specialty hospitals across India's major medical hubs. All
          treatment charges are paid 100% directly to the hospital with ₹0 Bondhu Care fee.
        </p>
      </div>

      <div
        class="border-terracotta-border bg-terracotta-tint text-oxford inline-flex items-center gap-2 self-start rounded-xl border px-4 py-2.5 text-xs font-semibold lg:self-end"
      >
        <ShieldCheckIcon class="text-terracotta size-4" />
        <span>{data.total} {data.total === 1 ? "Hospital" : "Hospitals"} Available</span>
      </div>
    </div>

    <form
      method="GET"
      action={resolve("/hospitals" as "/")}
      class="border-hairline bg-alabaster mt-8 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div>
        <label for="filter-city" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Medical Hub City
        </label>
        <select
          id="filter-city"
          name="city"
          value={data.filters.city}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
          class="border-hairline text-ink focus:border-cobalt w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Cities</option>
          {#each data.cities as city (city.id)}
            <option value={city.slug}>{city.name}</option>
          {/each}
        </select>
      </div>

      <div>
        <label for="filter-specialty" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Medical Specialty
        </label>
        <select
          id="filter-specialty"
          name="specialty"
          value={data.filters.specialty}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
          class="border-hairline text-ink focus:border-cobalt w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Specialties</option>
          {#each data.specialties as specialty (specialty.id)}
            <option value={specialty.slug}>{specialty.name}</option>
          {/each}
        </select>
      </div>

      <div>
        <label
          for="filter-accreditation"
          class="text-ink-charcoal mb-1 block text-xs font-semibold"
        >
          Accreditation
        </label>
        <select
          id="filter-accreditation"
          name="accreditation"
          value={data.filters.accreditation}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
          class="border-hairline text-ink focus:border-cobalt w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">Any Accreditation</option>
          {#each ACCREDITATIONS as acc (acc)}
            <option value={acc}>{acc}</option>
          {/each}
        </select>
      </div>

      <div class="flex items-end gap-2">
        <button
          type="submit"
          class="bg-oxford hover:bg-oxford-dark inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors"
        >
          <FilterIcon class="size-4" />
          <span>Apply Filters</span>
        </button>

        {#if data.filters.city || data.filters.specialty || data.filters.accreditation}
          <a
            href={resolve("/hospitals" as "/")}
            class="border-hairline text-ink-charcoal hover:border-cobalt hover:text-oxford rounded-xl border bg-white px-3.5 py-2 text-sm font-medium"
          >
            Reset
          </a>
        {/if}
      </div>
    </form>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    {#if data.hospitals.length > 0}
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.hospitals as hospital (hospital.id)}
          <HospitalCard
            name={hospital.name}
            slug={hospital.slug}
            tagline={hospital.tagline}
            cityName={hospital.cityName}
            cityState={hospital.cityState}
            accreditations={hospital.accreditations}
            bedCount={hospital.bedCount}
            heroImageKey={hospital.heroImageKey}
          />
        {/each}
      </div>

      <Pagination
        basePath="/hospitals"
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        params={{
          city: data.filters.city,
          specialty: data.filters.specialty,
          accreditation: data.filters.accreditation
        }}
      />
    {:else}
      <div class="border-hairline rounded-2xl border bg-white p-12 text-center">
        <Building2Icon class="text-ink-muted mx-auto size-10 opacity-50" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          No matching hospitals found
        </h2>
        <p class="text-ink-muted mx-auto mt-2 max-w-md text-sm">
          Try clearing one or more filters, or request a tailored shortlist from our care desk.
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={resolve("/hospitals" as "/")}
            class="border-hairline text-oxford hover:border-cobalt rounded-xl border px-4 py-2.5 text-sm font-semibold"
          >
            View All Hospitals
          </a>
          <a
            href={resolve("/get-opinion" as "/")}
            class="bg-oxford hover:bg-oxford-dark rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          >
            Request Free Opinion
          </a>
        </div>
      </div>
    {/if}
  </div>
</section>
