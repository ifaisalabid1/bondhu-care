<script lang="ts">
  import BookOpenIcon from "@lucide/svelte/icons/book-open";
  import FilterIcon from "@lucide/svelte/icons/filter";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import Pagination from "#lib/components/public/Pagination.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const hasFilters = $derived(Boolean(data.selectedSpecialty || data.page > 1));

  const seoMeta = $derived(
    buildSeoMeta({
      title: "Patient Guides & Medical Travel Resources",
      description:
        "Clear, practical guides for Indian and international families covering e-Medical visas, JCI & NABH hospital selection, and preparing medical records.",
      pathname: "/guides",
      noindex: hasFilters
    })
  );
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Guides" }]}
      currentPathname="/guides"
    />

    <div class="max-w-3xl">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        Patient Education
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
        Practical Guides for Your Medical Journey
      </h1>
      <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
        Checklists and explainers prepared by Bondhu Care coordinators to help families prepare
        medical documentation, visas, and hospital visits with confidence.
      </p>
    </div>

    <form
      method="GET"
      action={resolve("/guides" as "/")}
      class="border-hairline bg-alabaster mt-8 flex flex-wrap items-end gap-3 rounded-2xl border p-4"
    >
      <div class="min-w-[240px] flex-1">
        <label for="guide-specialty" class="text-ink-charcoal mb-1 block text-xs font-semibold">
          Filter by Topic / Specialty
        </label>
        <select
          id="guide-specialty"
          name="specialty"
          value={data.selectedSpecialty}
          onchange={(e) => e.currentTarget.form?.requestSubmit()}
          class="border-hairline text-ink focus:border-cobalt w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Topics</option>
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
          href={resolve("/guides" as "/")}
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
    {#if data.guides.length > 0}
      <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
        {#each data.guides as guide (guide.id)}
          {@const imgSrc = mediaUrl(guide.coverImageKey, { width: 800, height: 500, fit: "cover" })}
          <article
            class="group border-hairline hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all"
          >
            <a
              href={resolve(`/guides/${guide.slug}` as "/")}
              class="bg-slatemist aspect-16/10 overflow-hidden"
            >
              {#if imgSrc}
                <img
                  src={imgSrc}
                  alt={guide.title}
                  loading="lazy"
                  class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              {/if}
            </a>
            <div class="flex flex-1 flex-col justify-between p-5">
              <div>
                <div class="mb-2.5 flex items-center justify-between text-xs">
                  <span
                    class="border-terracotta-border bg-terracotta-tint text-terracotta rounded-full border px-2.5 py-0.5 font-semibold"
                  >
                    {guide.specialtyName ?? "Patient Guide"}
                  </span>
                  <span class="text-ink-muted">{guide.readingTimeMinutes} min read</span>
                </div>
                <h2
                  class="font-editorial text-oxford group-hover:text-cobalt text-xl leading-snug font-semibold transition-colors"
                >
                  <a href={resolve(`/guides/${guide.slug}` as "/")}>{guide.title}</a>
                </h2>
                {#if guide.excerpt}
                  <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
                    {guide.excerpt}
                  </p>
                {/if}
              </div>
              <div class="border-hairline mt-5 border-t pt-3.5">
                <a
                  href={resolve(`/guides/${guide.slug}` as "/")}
                  class="text-cobalt hover:text-oxford inline-flex items-center gap-1.5 text-xs font-semibold"
                >
                  <span>Read Guide</span>
                  <BookOpenIcon class="size-3.5" />
                </a>
              </div>
            </div>
          </article>
        {/each}
      </div>

      <Pagination
        basePath="/guides"
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        params={{ specialty: data.selectedSpecialty }}
      />
    {:else}
      <div class="border-hairline rounded-2xl border bg-white p-12 text-center">
        <BookOpenIcon class="text-ink-muted mx-auto size-10 opacity-50" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          No matching guides found
        </h2>
        <div class="mt-6">
          <a
            href={resolve("/guides" as "/")}
            class="border-hairline text-oxford hover:border-cobalt rounded-xl border px-5 py-2.5 text-sm font-semibold"
          >
            View All Guides
          </a>
        </div>
      </div>
    {/if}
  </div>
</section>
