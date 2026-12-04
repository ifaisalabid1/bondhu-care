<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import BookOpenIcon from "@lucide/svelte/icons/book-open";
  import CalendarClockIcon from "@lucide/svelte/icons/calendar-clock";
  import ClockIcon from "@lucide/svelte/icons/clock";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import DoctorCard from "#lib/components/public/DoctorCard.svelte";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import HospitalCard from "#lib/components/public/HospitalCard.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd, buildMedicalProcedureJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/treatments/${data.treatment.slug}`);
  const heroSrc = $derived(
    mediaUrl(data.treatment.heroImageKey, { width: 1200, height: 675, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.treatment.seoTitle || `${data.treatment.name} in India`,
      description:
        data.treatment.seoDescription ||
        data.treatment.shortDescription ||
        `Connect directly with accredited hospitals in India for ${data.treatment.name} with zero facilitation fee.`,
      pathname,
      imageKey: data.treatment.heroImageKey
    })
  );

  const jsonLdDocs = $derived([
    buildMedicalProcedureJsonLd({
      name: data.treatment.name,
      slug: data.treatment.slug,
      description: seoMeta.description
    }),
    ...(data.faqs.length > 0
      ? [
          buildFaqPageJsonLd(
            data.faqs.map((faq) => ({ question: faq.question, answerText: faq.answerText }))
          )
        ]
      : [])
  ]);

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello Bondhu Care, I would like a free specialist opinion regarding ${data.treatment.name}.`
    )}`
  );
</script>

<SeoHead meta={seoMeta} />
<JsonLd schema={jsonLdDocs} />

<section class="border-hairline border-b bg-white py-8 lg:py-12">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        { label: "Treatments", href: "/treatments" },
        { label: data.specialty.name, href: `/specialties/${data.specialty.slug}` },
        { label: data.treatment.name }
      ]}
      currentPathname={pathname}
    />

    <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div class="space-y-4 lg:col-span-7">
        <a
          href={resolve(`/specialties/${data.specialty.slug}` as "/")}
          class="border-terracotta-border bg-terracotta-tint text-terracotta inline-block rounded-full border px-3 py-1 text-xs font-bold tracking-wider uppercase hover:bg-white"
        >
          {data.specialty.name}
        </a>

        <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl lg:text-5xl">
          {data.treatment.name}
        </h1>

        {#if data.treatment.shortDescription}
          <p class="text-ink-charcoal max-w-2xl text-base leading-relaxed">
            {data.treatment.shortDescription}
          </p>
        {/if}

        {#if data.treatment.typicalHospitalStay || data.treatment.typicalRecoveryTime}
          <div class="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            {#if data.treatment.typicalHospitalStay}
              <div class="border-hairline bg-alabaster rounded-xl border p-4">
                <div class="text-ink-muted flex items-center gap-2 text-xs font-bold uppercase">
                  <ClockIcon class="text-terracotta size-4" />
                  Typical Hospital Stay
                </div>
                <p class="text-oxford mt-1.5 text-sm font-semibold">
                  {data.treatment.typicalHospitalStay}
                </p>
              </div>
            {/if}

            {#if data.treatment.typicalRecoveryTime}
              <div class="border-hairline bg-alabaster rounded-xl border p-4">
                <div class="text-ink-muted flex items-center gap-2 text-xs font-bold uppercase">
                  <CalendarClockIcon class="text-terracotta size-4" />
                  Typical Recovery Timeline
                </div>
                <p class="text-oxford mt-1.5 text-sm font-semibold">
                  {data.treatment.typicalRecoveryTime}
                </p>
              </div>
            {/if}
          </div>
        {/if}
      </div>

      <div class="lg:col-span-5">
        <div
          class="border-hairline bg-slatemist aspect-16/10 overflow-hidden rounded-2xl border shadow-card"
        >
          {#if heroSrc}
            <img src={heroSrc} alt={data.treatment.name} class="h-full w-full object-cover" />
          {:else}
            <div class="text-oxford flex h-full w-full items-center justify-center">
              <StethoscopeIcon class="size-14 opacity-40" />
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div class="space-y-10 lg:col-span-8">
        {#if data.treatment.contentHtml}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-4 text-2xl font-semibold">
              Clinical Overview &amp; Pre-Travel Guidance
            </h2>
            <RichContent html={data.treatment.contentHtml} />
          </div>
        {/if}

        {#if data.hospitals.length > 0}
          <div class="space-y-5">
            <h2 class="font-editorial text-oxford text-2xl font-semibold sm:text-3xl">
              Partner Hospitals Performing {data.treatment.name}
            </h2>
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {#each data.hospitals as hospital (hospital.id)}
                <HospitalCard
                  name={hospital.name}
                  slug={hospital.slug}
                  tagline={hospital.tagline}
                  cityName={hospital.cityName}
                  accreditations={hospital.accreditations}
                  heroImageKey={hospital.heroImageKey}
                />
              {/each}
            </div>
          </div>
        {/if}

        {#if data.doctors.length > 0}
          <div class="space-y-5">
            <h2 class="font-editorial text-oxford text-2xl font-semibold sm:text-3xl">
              Specialists for {data.treatment.name}
            </h2>
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {#each data.doctors as doctor (doctor.id)}
                <DoctorCard
                  name={doctor.name}
                  slug={doctor.slug}
                  designation={doctor.designation}
                  experienceYears={doctor.experienceYears}
                  photoKey={doctor.photoKey}
                />
              {/each}
            </div>
          </div>
        {/if}

        {#if data.articles.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-4 text-2xl font-semibold">
              Related Patient Guides
            </h2>
            <div class="space-y-3">
              {#each data.articles as article (article.id)}
                <a
                  href={resolve(`/guides/${article.slug}` as "/")}
                  class="border-hairline bg-alabaster hover:border-cobalt flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors"
                >
                  <div>
                    <h3 class="font-editorial text-oxford text-lg font-semibold">
                      {article.title}
                    </h3>
                    {#if article.excerpt}
                      <p class="text-ink-muted mt-1 text-xs">{article.excerpt}</p>
                    {/if}
                  </div>
                  <span
                    class="text-cobalt inline-flex shrink-0 items-center gap-1 text-xs font-semibold"
                  >
                    <BookOpenIcon class="size-3.5" />
                    {article.readingTimeMinutes} min
                  </span>
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.faqs.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <FaqAccordion items={data.faqs} heading="Procedure FAQs" eyebrow="" />
          </div>
        {/if}
      </div>

      <aside class="lg:col-span-4">
        <div class="sticky top-24 space-y-5">
          <div class="border-terracotta rounded-2xl border-t-4 bg-white p-6 shadow-card">
            <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
              ₹0 Facilitation Fee
            </span>
            <h2 class="font-editorial text-oxford mt-1.5 text-2xl font-bold">
              Get a Free Specialist Plan
            </h2>
            <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
              Share your reports to confirm candidacy for {data.treatment.name}, expected stay
              duration, and hospital options—with direct hospital billing only.
            </p>

            <div class="mt-5 space-y-3">
              <a
                href={resolve(`/get-opinion?treatment=${data.treatment.slug}` as "/")}
                class="bg-oxford hover:bg-oxford-dark flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>Request Free Opinion</span>
                <ArrowRightIcon class="size-4" />
              </a>

              <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                class="border-hairline text-oxford hover:border-cobalt hover:bg-slatemist flex w-full items-center justify-center gap-2 rounded-xl border bg-white px-5 py-3 text-sm font-semibold transition-colors"
              >
                <MessageCircleIcon class="text-terracotta size-4" />
                <span>WhatsApp Care Desk</span>
              </a>
              <!-- eslint-enable svelte/no-navigation-without-resolve -->
            </div>
          </div>

          <div class="border-hairline text-ink-muted rounded-2xl border bg-white p-5 text-xs">
            <div class="flex items-start gap-2.5">
              <ShieldCheckIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <p class="leading-relaxed">
                Bondhu Care never quotes or collects surgical fees. Every estimate and final invoice
                is issued directly by the treating hospital.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</section>
