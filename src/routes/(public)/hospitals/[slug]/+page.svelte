<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import BedDoubleIcon from "@lucide/svelte/icons/bed-double";
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import CalendarIcon from "@lucide/svelte/icons/calendar";
  import HeartPulseIcon from "@lucide/svelte/icons/heart-pulse";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import PlaneIcon from "@lucide/svelte/icons/plane";
  import QuoteIcon from "@lucide/svelte/icons/quote";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import DoctorCard from "#lib/components/public/DoctorCard.svelte";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd, buildHospitalJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/hospitals/${data.hospital.slug}`);
  const heroSrc = $derived(
    mediaUrl(data.hospital.heroImageKey, { width: 1200, height: 675, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.hospital.seoTitle || `${data.hospital.name}, ${data.city.name}`,
      description:
        data.hospital.seoDescription ||
        data.hospital.tagline ||
        `Connect directly with ${data.hospital.name} in ${data.city.name} through Bondhu Care with ₹0 facilitation fee.`,
      pathname,
      imageKey: data.hospital.heroImageKey
    })
  );

  const jsonLdDocs = $derived([
    buildHospitalJsonLd({
      name: data.hospital.name,
      slug: data.hospital.slug,
      description: seoMeta.description,
      address: data.hospital.address,
      cityName: data.city.name,
      imageUrl: heroSrc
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
      `Hello Bondhu Care, I would like a treatment plan at ${data.hospital.name} (${data.city.name}).`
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
        { label: "Hospitals", href: "/hospitals" },
        { label: data.city.name, href: `/cities/${data.city.slug}` },
        { label: data.hospital.name }
      ]}
      currentPathname={pathname}
    />

    <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div class="lg:col-span-7">
        {#if data.hospital.accreditations.length > 0}
          <div class="mb-4 flex flex-wrap gap-2">
            {#each data.hospital.accreditations as acc (acc)}
              <span
                class="border-terracotta-border bg-terracotta-tint text-terracotta inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold"
              >
                <ShieldCheckIcon class="size-3.5" />
                {acc} Accredited
              </span>
            {/each}
          </div>
        {/if}

        <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl lg:text-5xl">
          {data.hospital.name}
        </h1>

        <p class="text-cobalt mt-3 flex items-center gap-2 text-sm font-medium">
          <MapPinIcon class="text-terracotta size-4 shrink-0" />
          <span>{data.city.name}, {data.city.state}</span>
        </p>

        {#if data.hospital.tagline}
          <p class="text-ink-charcoal mt-4 max-w-2xl text-base leading-relaxed">
            {data.hospital.tagline}
          </p>
        {/if}

        <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {#if data.hospital.bedCount}
            <div class="border-hairline bg-alabaster rounded-xl border p-3.5">
              <BedDoubleIcon class="text-terracotta size-4" />
              <p class="text-oxford mt-1.5 text-lg font-bold">{data.hospital.bedCount}</p>
              <p class="text-ink-muted text-[11px]">Hospital Beds</p>
            </div>
          {/if}
          {#if data.hospital.icuBedCount}
            <div class="border-hairline bg-alabaster rounded-xl border p-3.5">
              <HeartPulseIcon class="text-terracotta size-4" />
              <p class="text-oxford mt-1.5 text-lg font-bold">{data.hospital.icuBedCount}</p>
              <p class="text-ink-muted text-[11px]">ICU Beds</p>
            </div>
          {/if}
          {#if data.hospital.establishedYear}
            <div class="border-hairline bg-alabaster rounded-xl border p-3.5">
              <CalendarIcon class="text-terracotta size-4" />
              <p class="text-oxford mt-1.5 text-lg font-bold">{data.hospital.establishedYear}</p>
              <p class="text-ink-muted text-[11px]">Established</p>
            </div>
          {/if}
          {#if data.hospital.airportDistanceKm}
            <div class="border-hairline bg-alabaster rounded-xl border p-3.5">
              <PlaneIcon class="text-terracotta size-4" />
              <p class="text-oxford mt-1.5 text-lg font-bold">
                {data.hospital.airportDistanceKm} km
              </p>
              <p class="text-ink-muted text-[11px]">From Airport</p>
            </div>
          {/if}
        </div>
      </div>

      <div class="lg:col-span-5">
        <div
          class="border-hairline bg-slatemist aspect-16/10 overflow-hidden rounded-2xl border shadow-card"
        >
          {#if heroSrc}
            <img src={heroSrc} alt={data.hospital.name} class="h-full w-full object-cover" />
          {:else}
            <div class="text-oxford flex h-full w-full items-center justify-center">
              <Building2Icon class="size-14 opacity-40" />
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
      <!-- Main Content -->
      <div class="space-y-10 lg:col-span-8">
        {#if data.hospital.contentHtml}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-4 text-2xl font-semibold">
              Hospital Overview &amp; Patient Support
            </h2>
            <RichContent html={data.hospital.contentHtml} />
          </div>
        {/if}

        {#if data.specialties.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford text-2xl font-semibold">Centers of Excellence</h2>
            <div class="mt-4 flex flex-wrap gap-2.5">
              {#each data.specialties as specialty (specialty.id)}
                <a
                  href={resolve(`/specialties/${specialty.slug}` as "/")}
                  class="border-hairline bg-alabaster text-oxford hover:border-cobalt hover:bg-slatemist rounded-xl border px-4 py-2 text-sm font-medium transition-colors"
                >
                  {specialty.name}
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.treatments.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford text-2xl font-semibold">
              Key Procedures Available
            </h2>
            <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {#each data.treatments as treatment (treatment.id)}
                <a
                  href={resolve(`/treatments/${treatment.slug}` as "/")}
                  class="border-hairline bg-alabaster hover:border-cobalt flex flex-col justify-between rounded-xl border p-4 transition-colors"
                >
                  <span class="font-editorial text-oxford text-lg font-semibold">
                    {treatment.name}
                  </span>
                  {#if treatment.typicalHospitalStay}
                    <span class="text-ink-muted mt-1.5 text-xs">
                      Typical Stay: {treatment.typicalHospitalStay}
                    </span>
                  {/if}
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.doctors.length > 0}
          <div class="space-y-5">
            <h2 class="font-editorial text-oxford text-2xl font-semibold sm:text-3xl">
              Senior Specialists at {data.hospital.name}
            </h2>
            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {#each data.doctors as doctor (doctor.id)}
                <DoctorCard
                  name={doctor.name}
                  slug={doctor.slug}
                  designation={doctor.designation}
                  qualifications={doctor.qualifications}
                  experienceYears={doctor.experienceYears}
                  primaryHospitalName={data.hospital.name}
                  cityName={data.city.name}
                  photoKey={doctor.photoKey}
                />
              {/each}
            </div>
          </div>
        {/if}

        {#if data.hospital.galleryKeys.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-4 text-2xl font-semibold">Campus Gallery</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {#each data.hospital.galleryKeys as item, idx (`${item.key}-${idx}`)}
                {@const galleryUrl = mediaUrl(item.key, { width: 800, height: 500, fit: "cover" })}
                {#if galleryUrl}
                  <figure class="border-hairline bg-slatemist overflow-hidden rounded-xl border">
                    <img
                      src={galleryUrl}
                      alt={item.alt || data.hospital.name}
                      loading="lazy"
                      class="aspect-16/10 w-full object-cover"
                    />
                  </figure>
                {/if}
              {/each}
            </div>
          </div>
        {/if}

        {#if data.testimonials.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-5 text-2xl font-semibold">Patient Stories</h2>
            <div class="space-y-4">
              {#each data.testimonials as story (story.id)}
                <blockquote class="border-hairline bg-alabaster rounded-xl border p-5">
                  <QuoteIcon class="text-terracotta mb-2 size-4" />
                  <p class="text-ink-charcoal text-sm leading-relaxed">“{story.quote}”</p>
                  <footer class="text-oxford mt-3 text-xs font-semibold">
                    {story.patientName} • {story.patientCountry}
                  </footer>
                </blockquote>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.faqs.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <FaqAccordion items={data.faqs} heading="Hospital FAQs" eyebrow="" />
          </div>
        {/if}
      </div>

      <!-- Sticky Consultation Sidebar -->
      <aside class="lg:col-span-4">
        <div class="sticky top-24 space-y-5">
          <div class="border-terracotta rounded-2xl border-t-4 bg-white p-6 shadow-card">
            <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
              ₹0 Facilitation Fee
            </span>
            <h2 class="font-editorial text-oxford mt-1.5 text-2xl font-bold">
              Request Opinion at This Hospital
            </h2>
            <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
              Share your medical reports for an official treatment plan and appointment scheduling
              with {data.hospital.name}. Pay 100% directly at hospital tariffs.
            </p>

            <div class="mt-5 space-y-3">
              <a
                href={resolve(`/get-opinion?hospital=${data.hospital.slug}` as "/")}
                class="bg-oxford hover:bg-oxford-dark flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>Get Free Treatment Plan</span>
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

          <div class="border-hairline rounded-2xl border bg-white p-6">
            <h3 class="text-oxford text-sm font-bold">Location &amp; Address</h3>
            <p class="text-ink-muted mt-2 text-xs leading-relaxed">
              {data.hospital.address || `${data.city.name}, ${data.city.state}`}
              {data.hospital.pincode ? ` — ${data.hospital.pincode}` : ""}
            </p>
            <div class="border-hairline mt-4 border-t pt-4">
              <a
                href={resolve(`/cities/${data.city.slug}` as "/")}
                class="text-cobalt hover:text-oxford text-xs font-semibold"
              >
                Explore all partner hospitals in {data.city.name} ->
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</section>
