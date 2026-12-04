<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import DoctorCard from "#lib/components/public/DoctorCard.svelte";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import HospitalCard from "#lib/components/public/HospitalCard.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import TreatmentCard from "#lib/components/public/TreatmentCard.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/specialties/${data.specialty.slug}`);
  const heroSrc = $derived(
    mediaUrl(data.specialty.heroImageKey, { width: 1200, height: 675, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.specialty.seoTitle || `${data.specialty.name} Treatment in India`,
      description:
        data.specialty.seoDescription ||
        data.specialty.shortDescription ||
        `Connect with accredited ${data.specialty.name} hospitals and specialists across India.`,
      pathname,
      imageKey: data.specialty.heroImageKey
    })
  );

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello Bondhu Care, I would like a specialist opinion in ${data.specialty.name}.`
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
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        { label: "Specialties", href: "/specialties" },
        { label: data.specialty.name }
      ]}
      currentPathname={pathname}
    />

    <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div class="space-y-4 lg:col-span-7">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Clinical Discipline
        </span>
        <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl lg:text-5xl">
          {data.specialty.name} in India
        </h1>
        {#if data.specialty.shortDescription}
          <p class="text-ink-charcoal max-w-2xl text-base leading-relaxed">
            {data.specialty.shortDescription}
          </p>
        {/if}

        <div class="flex flex-wrap gap-3 pt-2">
          <a
            href={resolve(`/get-opinion?specialty=${data.specialty.slug}` as "/")}
            class="bg-oxford hover:bg-oxford-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors"
          >
            <span>Request Free Opinion</span>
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
            <img src={heroSrc} alt={data.specialty.name} class="h-full w-full object-cover" />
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
  <div class="mx-auto max-w-350 space-y-14 px-4 sm:px-6 lg:px-8">
    {#if data.specialty.contentHtml}
      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <RichContent html={data.specialty.contentHtml} />
      </div>
    {/if}

    {#if data.treatments.length > 0}
      <div class="space-y-5">
        <div>
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Procedures Covered
          </span>
          <h2 class="font-editorial text-oxford mt-1 text-3xl font-semibold">
            Treatments in {data.specialty.name}
          </h2>
        </div>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {#each data.treatments as treatment (treatment.id)}
            <TreatmentCard
              name={treatment.name}
              slug={treatment.slug}
              shortDescription={treatment.shortDescription}
              specialtyName={data.specialty.name}
              typicalHospitalStay={treatment.typicalHospitalStay}
              typicalRecoveryTime={treatment.typicalRecoveryTime}
            />
          {/each}
        </div>
      </div>
    {/if}

    {#if data.hospitals.length > 0}
      <div class="space-y-5">
        <div>
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Accredited Network
          </span>
          <h2 class="font-editorial text-oxford mt-1 text-3xl font-semibold">
            Leading Hospitals for {data.specialty.name}
          </h2>
        </div>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
        <div>
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Clinical Leadership
          </span>
          <h2 class="font-editorial text-oxford mt-1 text-3xl font-semibold">
            Specialists in {data.specialty.name}
          </h2>
        </div>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

    {#if data.faqs.length > 0}
      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <FaqAccordion items={data.faqs} heading={`${data.specialty.name} FAQs`} eyebrow="" />
      </div>
    {/if}
  </div>
</section>
