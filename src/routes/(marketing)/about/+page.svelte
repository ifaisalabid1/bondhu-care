<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import AwardIcon from "@lucide/svelte/icons/award";
  import HeartHandshakeIcon from "@lucide/svelte/icons/heart-handshake";
  import LandmarkIcon from "@lucide/svelte/icons/landmark";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "About Bondhu Care — India Medical Facilitation Partner",
    description:
      "Learn how Bondhu Care connects Indian and international families with JCI and NABH accredited hospitals across India at ₹0 facilitation fee and 100% direct hospital billing.",
    pathname: "/about"
  });

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello Bondhu Care team, I would like to learn more about getting treatment in India."
    )}`
  );
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-16">
  <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      currentPathname="/about"
    />

    <span class="text-terracotta text-xs font-bold tracking-wider uppercase">Our Mission</span>
    <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
      Guided Medical Care Across India, Built Around Trust
    </h1>
    <p class="text-ink-charcoal mt-4 max-w-3xl text-base leading-relaxed sm:text-lg">
      For families traveling across states or crossing international borders for surgery, choosing a
      hospital should never feel opaque. Bondhu Care (“Bondhu” meaning friend) coordinates second
      opinions, priority consultations, and logistics across India's most trusted hospitals without
      charging patients a single rupee.
    </p>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div class="border-hairline rounded-2xl border bg-white p-6">
        <LandmarkIcon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-4 text-2xl font-semibold">100% Direct Billing</h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          We never hold funds or process medical payments. Families settle every consultation,
          diagnostic, and surgical invoice directly with the treating hospital.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6">
        <AwardIcon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-4 text-2xl font-semibold">
          Accredited Network Only
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          We partner strictly with JCI, NABH, and NABL accredited quaternary care institutions with
          proven clinical safety and infection control standards.
        </p>
      </div>

      <div class="border-hairline rounded-2xl border bg-white p-6">
        <HeartHandshakeIcon class="text-terracotta size-6" />
        <h2 class="font-editorial text-oxford mt-4 text-2xl font-semibold">
          Domestic &amp; Global Care
        </h2>
        <p class="text-ink-muted mt-2 text-sm leading-relaxed">
          From families traveling from Assam, Bihar, and Odisha to international guests arriving
          from Bangladesh, the Gulf, and East Africa—every case receives a dedicated coordinator.
        </p>
      </div>
    </div>

    <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
      <div class="flex items-start gap-3">
        <ShieldCheckIcon class="text-terracotta mt-1 size-5 shrink-0" />
        <div>
          <h2 class="font-editorial text-oxford text-2xl font-semibold">Our Role &amp; Ethics</h2>
          <p class="text-ink-charcoal mt-2 text-sm leading-relaxed">
            Bondhu Care operates strictly as a patient coordination and facilitation platform—not as
            a hospital or medical practitioner. All clinical diagnoses, treatment plans, and
            surgical risks are determined exclusively by licensed specialist physicians and treating
            hospitals.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-oxford rounded-2xl p-6 text-white sm:p-8">
      <h2 class="font-editorial text-2xl font-semibold sm:text-3xl">
        Ready to Speak With Our Care Desk?
      </h2>
      <p class="mt-2 max-w-2xl text-sm text-slate-300">
        Share your reports confidentially for a specialist-reviewed treatment plan within 24–48
        hours.
      </p>
      <div class="mt-5 flex flex-wrap gap-3">
        <a
          href={resolve("/get-opinion" as "/")}
          class="text-oxford hover:bg-terracotta-tint inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold"
        >
          <span>Get Free Medical Opinion</span>
          <ArrowRightIcon class="text-terracotta size-4" />
        </a>

        <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
        >
          <MessageCircleIcon class="text-terracotta-border size-4" />
          <span>WhatsApp Care Desk</span>
        </a>
        <!-- eslint-enable svelte/no-navigation-without-resolve -->
      </div>
    </div>
  </div>
</section>
