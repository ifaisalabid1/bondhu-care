<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import CheckIcon from "@lucide/svelte/icons/check";
  import FileUpIcon from "@lucide/svelte/icons/file-up";
  import HeartHandshakeIcon from "@lucide/svelte/icons/heart-handshake";
  import LandmarkIcon from "@lucide/svelte/icons/landmark";
  import PlaneIcon from "@lucide/svelte/icons/plane";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "How Bondhu Care Works — Patient Care Journey",
    description:
      "Step-by-step medical facilitation in India: free specialist report review, hospital shortlisting, visa & travel coordination, and 100% direct hospital billing.",
    pathname: "/how-it-works"
  });
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-16">
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "How It Works" }]}
      currentPathname="/how-it-works"
    />

    <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
      Structured, Transparent Care
    </span>
    <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
      How Bondhu Care Guides Your Medical Journey
    </h1>
    <p class="text-ink-charcoal mt-4 max-w-3xl text-base leading-relaxed sm:text-lg">
      From sharing initial diagnostic reports at home to post-discharge tele-follow-up, your family
      works with one dedicated coordinator at ₹0 facilitation fee.
    </p>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <div class="bg-oxford mb-4 flex size-12 items-center justify-center rounded-xl text-white">
          <FileUpIcon class="size-5" />
        </div>
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">Step 01</span>
        <h2 class="font-editorial text-oxford mt-1 text-2xl font-semibold">
          Share Reports Securely
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Upload recent prescriptions, biopsy reports, discharge summaries, or radiology summaries
          via our encrypted form or share directly on WhatsApp.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <div class="bg-oxford mb-4 flex size-12 items-center justify-center rounded-xl text-white">
          <StethoscopeIcon class="size-5" />
        </div>
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">Step 02</span>
        <h2 class="font-editorial text-oxford mt-1 text-2xl font-semibold">
          Receive Free Specialist Opinions
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Within 24–48 hours, we coordinate reviews from senior department heads across shortlisted
          JCI &amp; NABH hospitals—including expected length of stay and clinical sequence.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <div class="bg-oxford mb-4 flex size-12 items-center justify-center rounded-xl text-white">
          <PlaneIcon class="size-5" />
        </div>
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">Step 03</span>
        <h2 class="font-editorial text-oxford mt-1 text-2xl font-semibold">
          Visa, Travel &amp; Priority OPD
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          Once you select a hospital, we arrange Visa Invitation Letters (for international
          travelers), airport reception, nearby guesthouses, and day-one OPD appointments.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
        <div class="bg-oxford mb-4 flex size-12 items-center justify-center rounded-xl text-white">
          <HeartHandshakeIcon class="size-5" />
        </div>
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">Step 04</span>
        <h2 class="font-editorial text-oxford mt-1 text-2xl font-semibold">
          Direct Billing &amp; Post-Care Follow-Up
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          You settle all hospital charges directly at standard hospital counters via cash, card, or
          bank transfer—and we coordinate tele-consultations after returning home.
        </p>
      </div>
    </div>

    <div class="border-terracotta-border bg-terracotta-tint rounded-2xl border p-6 sm:p-8">
      <div class="flex items-start gap-4">
        <LandmarkIcon class="text-terracotta mt-1 size-6 shrink-0" />
        <div>
          <h2 class="font-editorial text-oxford text-2xl font-semibold">
            Why Direct Hospital Billing Matters
          </h2>
          <ul class="text-ink-charcoal mt-3 space-y-2 text-sm">
            <li class="flex items-start gap-2">
              <CheckIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>
                Official itemized hospital invoices issued directly in the patient's name.
              </span>
            </li>
            <li class="flex items-start gap-2">
              <CheckIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>Zero hidden markups, deposits, or platform collection fees.</span>
            </li>
            <li class="flex items-start gap-2">
              <CheckIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>Unbiased hospital shortlisting based solely on clinical fit and outcomes.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="text-center">
      <a
        href={resolve("/get-opinion" as "/")}
        class="bg-oxford hover:bg-oxford-dark inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-colors"
      >
        <span>Start With a Free Opinion</span>
        <ArrowRightIcon class="size-4" />
      </a>
    </div>
  </div>
</section>
