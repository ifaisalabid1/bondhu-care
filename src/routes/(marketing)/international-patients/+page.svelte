<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import FileCheck2Icon from "@lucide/svelte/icons/file-check-2";
  import Globe2Icon from "@lucide/svelte/icons/globe-2";
  import LanguagesIcon from "@lucide/svelte/icons/languages";
  import PlaneLandingIcon from "@lucide/svelte/icons/plane-landing";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "International Patient Care Desk in India",
    description:
      "End-to-end support for patients traveling to India from Bangladesh, the Middle East, Africa, and SAARC: visa letters, airport pickup, interpreters, and stays.",
    pathname: "/international-patients"
  });
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-16">
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "International Patients" }]}
      currentPathname="/international-patients"
    />

    <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
      Bangladesh • Middle East • Africa • SAARC
    </span>
    <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
      International Patient Support Desk
    </h1>
    <p class="text-ink-charcoal mt-4 max-w-3xl text-base leading-relaxed sm:text-lg">
      Traveling abroad for specialized surgery takes careful preparation. Our international care
      desk coordinates every clinical and travel detail before you board your flight to India.
    </p>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div class="border-hairline rounded-2xl border bg-white p-6">
        <FileCheck2Icon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          Medical Visa Invitation Letters
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          We coordinate directly with your selected hospital to issue official Visa Invitation
          Letters for both the patient (M-Visa) and up to two accompanying family attendants
          (MX-Visa).
        </p>
        <a
          href={resolve("/medical-visa" as "/")}
          class="text-cobalt hover:text-oxford mt-4 inline-block text-xs font-semibold"
        >
          Read Medical Visa Checklist ->
        </a>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6">
        <PlaneLandingIcon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          Airport Reception &amp; FRRO Support
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Complimentary terminal pickup in major hubs, local SIM &amp; currency exchange guidance,
          and step-by-step assistance with mandatory Foreigners Regional Registration Office (FRRO)
          registration.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6">
        <LanguagesIcon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          Language &amp; Interpreter Support
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Coordinated Arabic, Bengali, French, Swahili, and Nepali interpreter assistance alongside
          English-speaking medical boards so every diagnosis is clearly understood.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6">
        <Building2Icon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-3 text-2xl font-semibold">
          Verified Nearby Family Stays
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Clean guesthouses, serviced apartments, and kitchen-equipped recovery stays within short
          walking distance of partner hospitals—booked directly at transparent local rates.
        </p>
      </div>
    </div>

    <div class="bg-oxford rounded-2xl p-6 text-white sm:p-8">
      <div class="flex items-start gap-3">
        <Globe2Icon class="text-terracotta-border mt-1 size-6 shrink-0" />
        <div>
          <h2 class="font-editorial text-2xl font-semibold sm:text-3xl">
            Pre-Arrival Specialist Review
          </h2>
          <p class="mt-2 max-w-2xl text-sm text-slate-300">
            Receive an evaluation of your reports and recommended hospitals before booking flights.
            All treatment bills are settled directly at the hospital.
          </p>
          <a
            href={resolve("/get-opinion" as "/")}
            class="text-oxford hover:bg-terracotta-tint mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold"
          >
            <span>Request International Plan</span>
            <ArrowRightIcon class="text-terracotta size-4" />
          </a>
        </div>
      </div>
    </div>
  </div>
</section>
