<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const seoMeta = buildSeoMeta({
    title: "Medical Specialties in India",
    description:
      "Explore centers of clinical excellence across cardiac sciences, oncology, orthopedics, neurosurgery, organ transplants, gastroenterology, IVF, and urology in India.",
    pathname: "/specialties"
  });
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-14">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Specialties" }]}
      currentPathname="/specialties"
    />

    <div class="max-w-3xl">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        Centers of Clinical Excellence
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
        Specialized Care Across Major Medical Disciplines
      </h1>
      <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
        Select a clinical discipline to review available procedures, accredited Indian hospitals,
        and senior sub-specialty doctors with ₹0 Bondhu Care facilitation fee.
      </p>
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {#each data.specialties as specialty (specialty.id)}
        {@const imgSrc = mediaUrl(specialty.heroImageKey, {
          width: 800,
          height: 500,
          fit: "cover"
        })}
        <article
          class="group border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all"
        >
          <a
            href={resolve(`/specialties/${specialty.slug}` as "/")}
            class="bg-slatemist relative aspect-16/10 overflow-hidden"
          >
            {#if imgSrc}
              <img
                src={imgSrc}
                alt={specialty.name}
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            {:else}
              <div class="text-oxford flex h-full w-full items-center justify-center">
                <StethoscopeIcon class="size-10 opacity-40" />
              </div>
            {/if}
            <div
              class="from-oxford/40 absolute inset-0 bg-gradient-to-t via-transparent to-transparent"
            ></div>
          </a>

          <div class="flex flex-1 flex-col justify-between p-6">
            <div>
              <h2 class="font-editorial text-oxford group-hover:text-cobalt text-2xl font-semibold">
                <a href={resolve(`/specialties/${specialty.slug}` as "/")}>{specialty.name}</a>
              </h2>
              {#if specialty.shortDescription}
                <p class="text-ink-muted mt-2 text-sm leading-relaxed">
                  {specialty.shortDescription}
                </p>
              {/if}
            </div>

            <div
              class="border-hairline mt-5 flex items-center justify-between border-t pt-4 text-xs"
            >
              <a
                href={resolve(`/specialties/${specialty.slug}` as "/")}
                class="text-oxford hover:text-cobalt font-semibold"
              >
                Explore Specialty
              </a>
              <a
                href={resolve(`/get-opinion?specialty=${specialty.slug}` as "/")}
                class="text-cobalt hover:text-oxford inline-flex items-center gap-1 font-semibold"
              >
                <span>Free Opinion</span>
                <ArrowRightIcon class="size-3.5" />
              </a>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
