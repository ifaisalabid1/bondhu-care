<script lang="ts">
  import FilterIcon from "@lucide/svelte/icons/filter";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import DoctorCard from "#lib/components/public/DoctorCard.svelte";
  import Pagination from "#lib/components/public/Pagination.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const hasFilters = $derived(
    Boolean(data.filters.city || data.filters.specialty || data.filters.hospital || data.page > 1)
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: "Senior Specialist Doctors in India",
      description:
        "Consult department heads and fellowship-trained surgeons across cardiac sciences, oncology, orthopedics, neurosurgery, and organ transplants in India.",
      pathname: "/doctors",
      noindex: hasFilters
    })
  );
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Doctors" }]}
      currentPathname="/doctors"
    />

    <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div class="max-w-3xl">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Clinical Leadership
        </span>
        <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
          Consult Senior Specialists in India
        </h1>
        <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          Share your diagnostic scans for a confidential second opinion from experienced specialists
          at India's accredited quaternary hospitals.
        </p>
      </div>

      <div
        class="border-terracotta-border bg-terracotta-tint text-oxford inline-flex items-center gap-2 self-start rounded-xl border px-4 py-2.5 text-xs font-semibold lg:self-end"
      >
        <ShieldCheckIcon class="text-terracotta size-4" />
        <span>{data.total} {data.total === 1 ? "Specialist" : "Specialists"} Available</span>
      </div>
    </div>

    <form
      method="GET"
      action={resolve("/doctors" as "/")}
      class="border-hairline bg-alabaster mt-8 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-3"
    >
      <div>
        <label for="doc-city" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Medical Hub City
        </label>
        <select
          id="doc-city"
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
        <label for="doc-specialty" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Medical Specialty
        </label>
        <select
          id="doc-specialty"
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

      <div class="flex items-end gap-2">
        <button
          type="submit"
          class="bg-oxford hover:bg-oxford-dark inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors"
        >
          <FilterIcon class="size-4" />
          <span>Apply Filters</span>
        </button>

        {#if data.filters.city || data.filters.specialty || data.filters.hospital}
          <a
            href={resolve("/doctors" as "/")}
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
    {#if data.doctors.length > 0}
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.doctors as doctor (doctor.id)}
          <DoctorCard
            name={doctor.name}
            slug={doctor.slug}
            designation={doctor.designation}
            qualifications={doctor.qualifications}
            experienceYears={doctor.experienceYears}
            primaryHospitalName={doctor.primaryHospitalName}
            cityName={doctor.cityName}
            photoKey={doctor.photoKey}
          />
        {/each}
      </div>

      <Pagination
        basePath="/doctors"
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        params={{
          city: data.filters.city,
          specialty: data.filters.specialty,
          hospital: data.filters.hospital
        }}
      />
    {:else}
      <div class="border-hairline rounded-2xl border bg-white p-12 text-center">
        <StethoscopeIcon class="text-ink-muted mx-auto size-10 opacity-50" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          No matching specialists found
        </h2>
        <p class="text-ink-muted mx-auto mt-2 max-w-md text-sm">
          Adjust your filters or ask our care desk to recommend the right department head for your
          case.
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={resolve("/doctors" as "/")}
            class="border-hairline text-oxford hover:border-cobalt rounded-xl border px-4 py-2.5 text-sm font-semibold"
          >
            View All Doctors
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
