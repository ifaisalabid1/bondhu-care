<script lang="ts">
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "Terms of Use & Medical Disclaimer",
    description:
      "Terms governing use of Bondhu Care medical facilitation services, non-medical advisory scope, and direct hospital billing policy.",
    pathname: "/terms"
  });
</script>

<SeoHead meta={seoMeta} />

<article class="bg-alabaster py-10 lg:py-16">
  <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]}
      currentPathname="/terms"
    />

    <header class="mb-8">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        Legal &amp; Scope of Service
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
        Terms of Use &amp; Medical Disclaimer
      </h1>
    </header>

    <div
      class="border-hairline prose max-w-none rounded-2xl border bg-white p-6 prose-slate sm:p-10"
    >
      <h2>1. Medical Facilitation Only — Not Medical Advice</h2>
      <p>
        Bondhu Care is an independent patient care coordination platform. We do not operate
        hospitals, provide medical diagnoses, or prescribe treatment. Information published on this
        website is intended strictly for patient education. Every clinical decision rests solely
        with the patient and their licensed treating physician.
      </p>

      <h2>2. Direct Hospital Billing &amp; ₹0 Patient Fee</h2>
      <p>
        Bondhu Care does not charge patients any coordination fee and does not accept, hold, or
        process treatment payments. All hospital deposits, surgical invoices, diagnostics, and
        pharmacy charges are paid 100% directly to the treating hospital.
      </p>

      <h2>3. Emergencies</h2>
      <p>
        Do not use online inquiry forms for life-threatening medical emergencies. In an emergency,
        please contact your local emergency services or visit the nearest hospital emergency
        department immediately.
      </p>

      <h2>4. Governing Jurisdiction</h2>
      <p>
        These terms are governed by the laws of India. Any inquiries regarding these terms may be
        directed to <strong>care@bondhucare.in</strong>.
      </p>
    </div>
  </div>
</article>
