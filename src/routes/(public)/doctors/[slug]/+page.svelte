<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import AwardIcon from "@lucide/svelte/icons/award";
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import LanguagesIcon from "@lucide/svelte/icons/languages";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import QuoteIcon from "@lucide/svelte/icons/quote";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd, buildPhysicianJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/doctors/${data.doctor.slug}`);
  const primaryHospital = $derived(
    data.hospitals.find((item) => item.isPrimary) ?? data.hospitals[0] ?? null
  );
  const photoSrc = $derived(
    mediaUrl(data.doctor.photoKey, { width: 800, height: 1000, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title:
        data.doctor.seoTitle ||
        `${data.doctor.name} — ${data.doctor.designation || "Senior Specialist"}`,
      description:
        data.doctor.seoDescription ||
        `Request a free medical opinion from ${data.doctor.name} (${data.doctor.qualifications}) via Bondhu Care.`,
      pathname,
      imageKey: data.doctor.photoKey
    })
  );

  const jsonLdDocs = $derived([
    buildPhysicianJsonLd({
      name: data.doctor.name,
      slug: data.doctor.slug,
      description: seoMeta.description,
      designation: data.doctor.designation || "Medical Specialist",
      hospitalName: primaryHospital?.name ?? null,
      imageUrl: photoSrc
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
      `Hello Bondhu Care, I would like a free medical opinion from ${data.doctor.name}.`
    )}`
  );
</script>

<SeoHead meta={seoMeta} />
<JsonLd schema={jsonLdDocs} />

<section class="border-hairline border-b bg-white py-8 lg:py-12">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        { label: "Doctors", href: "/doctors" },
        { label: data.doctor.name }
      ]}
      currentPathname={pathname}
    />

    <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      <div class="lg:col-span-4">
        <div
          class="border-hairline bg-slatemist mx-auto aspect-4/5 max-w-sm overflow-hidden rounded-2xl border shadow-card"
        >
          {#if photoSrc}
            <img
              src={photoSrc}
              alt={data.doctor.name}
              class="h-full w-full object-cover object-top"
            />
          {:else}
            <div class="text-oxford flex h-full w-full items-center justify-center">
              <StethoscopeIcon class="size-16 opacity-40" />
            </div>
          {/if}
        </div>
      </div>

      <div class="space-y-4 lg:col-span-8">
        <div class="flex flex-wrap items-center gap-2">
          {#if data.doctor.experienceYears != null}
            <span
              class="border-terracotta-border bg-terracotta-tint text-terracotta inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold"
            >
              <AwardIcon class="size-3.5" />
              {data.doctor.experienceYears}+ Years Clinical Experience
            </span>
          {/if}
          {#each data.specialties as specialty (specialty.id)}
            <a
              href={resolve(`/specialties/${specialty.slug}` as "/")}
              class="border-hairline bg-alabaster text-oxford hover:border-cobalt rounded-full border px-3 py-1 text-xs font-semibold"
            >
              {specialty.name}
            </a>
          {/each}
        </div>

        <div>
          <h1 class="font-editorial text-oxford text-3xl font-semibold sm:text-4xl lg:text-5xl">
            {data.doctor.name}
          </h1>
          {#if data.doctor.qualifications}
            <p class="text-cobalt mt-2 text-base font-semibold">{data.doctor.qualifications}</p>
          {/if}
          {#if data.doctor.designation}
            <p class="text-ink-charcoal mt-1 text-base">{data.doctor.designation}</p>
          {/if}
        </div>

        <div class="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          {#if primaryHospital}
            <a
              href={resolve(`/hospitals/${primaryHospital.slug}` as "/")}
              class="border-hairline bg-alabaster hover:border-cobalt flex items-start gap-3 rounded-xl border p-4 transition-colors"
            >
              <Building2Icon class="text-terracotta mt-0.5 size-5 shrink-0" />
              <div>
                <p class="text-ink-muted text-xs font-bold uppercase">Primary Hospital</p>
                <p class="text-oxford text-sm font-semibold">{primaryHospital.name}</p>
                <p class="text-ink-muted text-xs">{primaryHospital.cityName}</p>
              </div>
            </a>
          {/if}

          {#if data.doctor.languagesSpoken.length > 0}
            <div class="border-hairline bg-alabaster flex items-start gap-3 rounded-xl border p-4">
              <LanguagesIcon class="text-terracotta mt-0.5 size-5 shrink-0" />
              <div>
                <p class="text-ink-muted text-xs font-bold uppercase">Languages Spoken</p>
                <p class="text-oxford text-sm font-semibold">
                  {data.doctor.languagesSpoken.join(", ")}
                </p>
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div class="space-y-8 lg:col-span-8">
        {#if data.doctor.bioHtml}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-4 text-2xl font-semibold">
              Clinical Profile &amp; Expertise
            </h2>
            <RichContent html={data.doctor.bioHtml} />
          </div>
        {/if}

        {#if data.treatments.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford text-2xl font-semibold">
              Procedures &amp; Clinical Focus
            </h2>
            <div class="mt-4 flex flex-wrap gap-2.5">
              {#each data.treatments as treatment (treatment.id)}
                <a
                  href={resolve(`/treatments/${treatment.slug}` as "/")}
                  class="border-hairline bg-alabaster text-oxford hover:border-cobalt hover:bg-slatemist rounded-xl border px-4 py-2 text-sm font-medium transition-colors"
                >
                  {treatment.name}
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.hospitals.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford text-2xl font-semibold">Affiliated Hospitals</h2>
            <div class="mt-4 space-y-3">
              {#each data.hospitals as hospital (hospital.id)}
                <a
                  href={resolve(`/hospitals/${hospital.slug}` as "/")}
                  class="border-hairline bg-alabaster hover:border-cobalt flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 transition-colors"
                >
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-editorial text-oxford text-lg font-semibold">
                        {hospital.name}
                      </span>
                      {#if hospital.isPrimary}
                        <span
                          class="bg-terracotta-tint text-terracotta rounded-full px-2 py-0.5 text-[11px] font-semibold"
                        >
                          Primary
                        </span>
                      {/if}
                    </div>
                    <p class="text-ink-muted mt-0.5 text-xs">{hospital.cityName}</p>
                  </div>
                  {#if hospital.accreditations.length > 0}
                    <div class="flex flex-wrap gap-1.5">
                      {#each hospital.accreditations as acc (acc)}
                        <span
                          class="border-hairline text-oxford inline-flex items-center gap-1 rounded-full border bg-white px-2.5 py-0.5 text-[11px] font-semibold"
                        >
                          <ShieldCheckIcon class="text-terracotta size-3" />
                          {acc}
                        </span>
                      {/each}
                    </div>
                  {/if}
                </a>
              {/each}
            </div>
          </div>
        {/if}

        {#if data.testimonials.length > 0}
          <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
            <h2 class="font-editorial text-oxford mb-5 text-2xl font-semibold">
              Verified Patient Stories
            </h2>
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
            <FaqAccordion items={data.faqs} heading="Specialist FAQs" eyebrow="" />
          </div>
        {/if}
      </div>

      <aside class="lg:col-span-4">
        <div
          class="border-terracotta sticky top-24 rounded-2xl border-t-4 bg-white p-6 shadow-card"
        >
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            ₹0 Facilitation Fee
          </span>
          <h2 class="font-editorial text-oxford mt-1.5 text-2xl font-bold">
            Consult {data.doctor.name}
          </h2>
          <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
            Upload your recent scans and pathology reports for an independent clinical opinion and
            OPD appointment coordination.
          </p>

          <div class="mt-5 space-y-3">
            <a
              href={resolve(`/get-opinion?doctor=${data.doctor.slug}` as "/")}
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
      </aside>
    </div>
  </div>
</section>
