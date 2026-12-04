<script lang="ts">
  import BookOpenIcon from "@lucide/svelte/icons/book-open";
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import SearchIcon from "@lucide/svelte/icons/search";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  type ResultTab = "all" | "hospitals" | "doctors" | "treatments" | "specialties" | "guides";

  let { data }: { data: PageData } = $props();
  let activeTab = $state<ResultTab>("all");

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.results.query
        ? `Search results for "${data.results.query}"`
        : "Search Hospitals, Doctors & Treatments",
      description:
        "Search JCI and NABH accredited hospitals, senior doctors, medical procedures, specialties, and patient guides across India.",
      pathname: "/search",
      noindex: true
    })
  );

  function showSection(section: Exclude<ResultTab, "all">): boolean {
    return activeTab === "all" || activeTab === section;
  }
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Search" }]}
      currentPathname="/search"
    />

    <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl">
      Search Bondhu Care Directory
    </h1>
    <p class="text-ink-muted mt-2 text-sm sm:text-base">
      Find accredited hospitals, senior doctors, treatments, specialties, and medical travel guides.
    </p>

    <form
      method="GET"
      action={resolve("/search" as "/")}
      class="mt-6 flex flex-col gap-3 sm:flex-row"
    >
      <div class="relative flex-1">
        <SearchIcon
          class="text-ink-muted pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
        />
        <input
          type="search"
          name="q"
          value={data.results.query}
          placeholder="Search e.g. cardiac bypass, robotic knee, Kolkata, Dr. Deshmukh..."
          class="border-hairline bg-alabaster text-ink focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border py-3 pr-4 pl-11 text-sm focus:bg-white focus:ring-2 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        class="bg-oxford hover:bg-oxford-dark rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors"
      >
        Search
      </button>
    </form>

    {#if data.results.query.length >= 2}
      <div class="mt-6 flex flex-wrap gap-2">
        {#each [{ key: "all", label: `All (${data.results.totalCount})` }, { key: "hospitals", label: `Hospitals (${data.results.hospitals.length})` }, { key: "doctors", label: `Doctors (${data.results.doctors.length})` }, { key: "treatments", label: `Treatments (${data.results.treatments.length})` }, { key: "specialties", label: `Specialties (${data.results.specialties.length})` }, { key: "guides", label: `Guides (${data.results.articles.length})` }] as tab (tab.key)}
          <button
            type="button"
            onclick={() => (activeTab = tab.key as ResultTab)}
            class={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? "bg-oxford text-white"
                : "border-hairline bg-alabaster text-ink-charcoal hover:border-cobalt border"
            }`}
          >
            {tab.label}
          </button>
        {/each}
      </div>
    {/if}
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
    {#if data.results.query.length < 2}
      <div class="border-hairline rounded-2xl border bg-white p-10 text-center">
        <SearchIcon class="text-ink-muted mx-auto size-9 opacity-50" />
        <p class="text-ink-muted mt-3 text-sm">
          Enter at least 2 characters above to search across our Indian hospital and specialist
          directory.
        </p>
      </div>
    {:else if data.results.totalCount === 0}
      <div class="border-hairline rounded-2xl border bg-white p-12 text-center">
        <h2 class="font-editorial text-oxford text-2xl font-semibold">
          No results found for “{data.results.query}”
        </h2>
        <p class="text-ink-muted mx-auto mt-2 max-w-md text-sm">
          Try a broader term or ask our clinical coordinators to recommend the right specialist and
          hospital for your diagnosis.
        </p>
        <div class="mt-6">
          <a
            href={resolve("/get-opinion" as "/")}
            class="bg-oxford hover:bg-oxford-dark inline-flex rounded-xl px-5 py-3 text-sm font-semibold text-white"
          >
            Request Free Opinion
          </a>
        </div>
      </div>
    {:else}
      {#if showSection("hospitals") && data.results.hospitals.length > 0}
        <div class="space-y-4">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">Hospitals</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {#each data.results.hospitals as item (item.id)}
              <a
                href={resolve(`/hospitals/${item.slug}` as "/")}
                class="border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all"
              >
                <div>
                  <span class="text-cobalt inline-flex items-center gap-1 text-xs font-semibold">
                    <Building2Icon class="text-terracotta size-3.5" />
                    {item.cityName}
                  </span>
                  <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">{item.name}</h3>
                  {#if item.tagline}
                    <p class="text-ink-muted mt-1.5 text-xs">{item.tagline}</p>
                  {/if}
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}

      {#if showSection("doctors") && data.results.doctors.length > 0}
        <div class="space-y-4">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">Senior Doctors</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {#each data.results.doctors as item (item.id)}
              <a
                href={resolve(`/doctors/${item.slug}` as "/")}
                class="border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all"
              >
                <div>
                  <span
                    class="text-terracotta inline-flex items-center gap-1 text-xs font-semibold"
                  >
                    <StethoscopeIcon class="size-3.5" />
                    {item.experienceYears
                      ? `${item.experienceYears}+ Yrs Experience`
                      : "Specialist"}
                  </span>
                  <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">{item.name}</h3>
                  {#if item.designation}
                    <p class="text-cobalt mt-1 text-xs font-medium">{item.designation}</p>
                  {/if}
                  {#if item.primaryHospitalName}
                    <p class="text-ink-muted mt-1 text-xs">{item.primaryHospitalName}</p>
                  {/if}
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}

      {#if showSection("treatments") && data.results.treatments.length > 0}
        <div class="space-y-4">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">
            Treatments &amp; Procedures
          </h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {#each data.results.treatments as item (item.id)}
              <a
                href={resolve(`/treatments/${item.slug}` as "/")}
                class="border-hairline hover:border-cobalt/40 hover:shadow-soft rounded-2xl border bg-white p-5 transition-all"
              >
                <span class="text-terracotta text-[11px] font-bold uppercase">
                  {item.specialtyName}
                </span>
                <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">{item.name}</h3>
                {#if item.shortDescription}
                  <p class="text-ink-muted mt-1.5 text-xs">{item.shortDescription}</p>
                {/if}
              </a>
            {/each}
          </div>
        </div>
      {/if}

      {#if showSection("specialties") && data.results.specialties.length > 0}
        <div class="space-y-4">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">Specialties</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {#each data.results.specialties as item (item.id)}
              <a
                href={resolve(`/specialties/${item.slug}` as "/")}
                class="border-hairline hover:border-cobalt/40 hover:shadow-soft rounded-2xl border bg-white p-5 transition-all"
              >
                <h3 class="font-editorial text-oxford text-xl font-semibold">{item.name}</h3>
                {#if item.shortDescription}
                  <p class="text-ink-muted mt-1.5 text-xs">{item.shortDescription}</p>
                {/if}
              </a>
            {/each}
          </div>
        </div>
      {/if}

      {#if showSection("guides") && data.results.articles.length > 0}
        <div class="space-y-4">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">Patient Guides</h2>
          <div class="grid grid-cols-1 gap-4">
            {#each data.results.articles as item (item.id)}
              <a
                href={resolve(`/guides/${item.slug}` as "/")}
                class="border-hairline hover:border-cobalt/40 hover:shadow-soft flex items-start justify-between gap-4 rounded-2xl border bg-white p-5 transition-all"
              >
                <div>
                  <h3 class="font-editorial text-oxford text-xl font-semibold">{item.title}</h3>
                  {#if item.excerpt}
                    <p class="text-ink-muted mt-1.5 text-xs">{item.excerpt}</p>
                  {/if}
                </div>
                <span
                  class="text-cobalt inline-flex shrink-0 items-center gap-1 text-xs font-semibold"
                >
                  <BookOpenIcon class="size-3.5" />
                  {item.readingTimeMinutes} min
                </span>
              </a>
            {/each}
          </div>
        </div>
      {/if}
    {/if}
  </div>
</section>
