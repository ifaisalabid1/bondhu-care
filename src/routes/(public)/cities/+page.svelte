<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const seoMeta = buildSeoMeta({
    title: "Top Medical Destinations in India",
    description:
      "Explore accredited healthcare hubs across Delhi NCR, Mumbai, Chennai, Bengaluru, Kolkata, and Hyderabad for Indian and international patients.",
    pathname: "/cities"
  });
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Cities" }]}
      currentPathname="/cities"
    />

    <div class="max-w-3xl">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        Premier Healthcare Hubs
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
        Top Medical Destinations in India
      </h1>
      <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
        Choose an Indian medical hub based on clinical specialization, direct flight access, and
        language or family stay convenience.
      </p>
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {#each data.cities as city (city.id)}
        {@const imgSrc = mediaUrl(city.heroImageKey, { width: 900, height: 520, fit: "cover" })}
        <article
          class="group border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all"
        >
          <a
            href={resolve(`/cities/${city.slug}` as "/")}
            class="bg-slatemist relative h-48 overflow-hidden"
          >
            {#if imgSrc}
              <img
                src={imgSrc}
                alt={`${city.name} Medical Hub`}
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            {/if}
            <div
              class="from-oxford-dark/80 via-oxford/20 absolute inset-0 bg-gradient-to-t to-transparent"
            ></div>
            <div class="absolute inset-x-4 bottom-3.5 flex items-end justify-between text-white">
              <div>
                <h2 class="font-editorial text-2xl font-semibold">{city.name}</h2>
                <p class="text-[11px] text-slate-200">{city.state}</p>
              </div>
              <span
                class="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs"
              >
                {city.hospitalCount}
                {city.hospitalCount === 1 ? "Hospital" : "Hospitals"}
              </span>
            </div>
          </a>

          <div class="flex flex-1 flex-col justify-between p-5">
            {#if city.shortDescription}
              <p class="text-ink-muted text-sm leading-relaxed">{city.shortDescription}</p>
            {/if}
            <div
              class="border-hairline mt-5 flex items-center justify-between border-t pt-3.5 text-xs"
            >
              <a
                href={resolve(`/cities/${city.slug}` as "/")}
                class="text-oxford hover:text-cobalt font-semibold"
              >
                Explore City Hospitals
              </a>
              <a
                href={resolve(`/get-opinion?city=${city.slug}` as "/")}
                class="text-cobalt hover:text-oxford inline-flex items-center gap-1 font-semibold"
              >
                <span>Get Plan</span>
                <ArrowRightIcon class="size-3.5" />
              </a>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
