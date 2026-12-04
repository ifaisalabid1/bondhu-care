<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import HospitalCard from "#lib/components/public/HospitalCard.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/cities/${data.city.slug}`);
  const heroSrc = $derived(
    mediaUrl(data.city.heroImageKey, { width: 1200, height: 675, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.city.seoTitle || `Medical Treatment in ${data.city.name}`,
      description:
        data.city.seoDescription ||
        data.city.shortDescription ||
        `Find JCI & NABH accredited hospitals in ${data.city.name}, ${data.city.state} with 100% direct hospital billing.`,
      pathname,
      imageKey: data.city.heroImageKey
    })
  );

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello Bondhu Care, I would like assistance choosing a hospital in ${data.city.name}.`
    )}`
  );
</script>

<SeoHead meta={seoMeta} />
{#if data.faqs.length > 0}
  <JsonLd
    schema={buildFaqPageJsonLd(
      data.faqs.map((faq) => ({ question: faq.question, answerText: faq.answerText }))
    )}
  />
{/if}

<section class="border-hairline border-b bg-white py-8 lg:py-12">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        { label: "Cities", href: "/cities" },
        { label: data.city.name }
      ]}
      currentPathname={pathname}
    />

    <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div class="space-y-4 lg:col-span-7">
        <p
          class="text-terracotta inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase"
        >
          <MapPinIcon class="size-3.5" />
          <span>{data.city.state}, India</span>
        </p>
        <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl lg:text-5xl">
          Medical Treatment in {data.city.name}
        </h1>
        {#if data.city.shortDescription}
          <p class="text-ink-charcoal max-w-2xl text-base leading-relaxed">
            {data.city.shortDescription}
          </p>
        {/if}

        <div class="flex flex-wrap gap-3 pt-2">
          <a
            href={resolve(`/get-opinion?city=${data.city.slug}` as "/")}
            class="bg-oxford hover:bg-oxford-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors"
          >
            <span>Plan Care in {data.city.name}</span>
            <ArrowRightIcon class="size-4" />
          </a>

          <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            class="border-hairline text-oxford hover:border-cobalt hover:bg-slatemist inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3 text-sm font-semibold transition-colors"
          >
            <MessageCircleIcon class="text-terracotta size-4" />
            <span>WhatsApp Care Desk</span>
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>
      </div>

      <div class="lg:col-span-5">
        <div
          class="border-hairline bg-slatemist aspect-16/10 overflow-hidden rounded-2xl border shadow-card"
        >
          {#if heroSrc}
            <img src={heroSrc} alt={data.city.name} class="h-full w-full object-cover" />
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
    {#if data.city.contentHtml}
      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <RichContent html={data.city.contentHtml} />
      </div>
    {/if}

    <div class="space-y-5">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Accredited Network
          </span>
          <h2 class="font-editorial text-oxford mt-1 text-3xl font-semibold">
            Partner Hospitals in {data.city.name}
          </h2>
        </div>
        <a
          href={resolve(`/doctors?city=${data.city.slug}` as "/")}
          class="text-cobalt hover:text-oxford text-sm font-semibold"
        >
          View specialists in {data.city.name} ->
        </a>
      </div>

      {#if data.hospitals.length > 0}
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {#each data.hospitals as hospital (hospital.id)}
            <HospitalCard
              name={hospital.name}
              slug={hospital.slug}
              tagline={hospital.tagline}
              cityName={data.city.name}
              cityState={data.city.state}
              accreditations={hospital.accreditations}
              bedCount={hospital.bedCount}
              heroImageKey={hospital.heroImageKey}
            />
          {/each}
        </div>
      {:else}
        <div
          class="border-hairline text-ink-muted rounded-2xl border bg-white p-10 text-center text-sm"
        >
          No published hospitals listed for {data.city.name} yet.
        </div>
      {/if}
    </div>

    {#if data.faqs.length > 0}
      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <FaqAccordion items={data.faqs} heading={`${data.city.name} Patient FAQs`} eyebrow="" />
      </div>
    {/if}
  </div>
</section>
