<script lang="ts">
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { SITE_CONFIG } from "#lib/config/site.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "Privacy Policy & Medical Report Confidentiality",
    description:
      "How Bondhu Care collects, encrypts, and limits access to patient medical reports and contact details under strict healthcare privacy safeguards.",
    pathname: "/privacy-policy"
  });
</script>

<SeoHead meta={seoMeta} />

<article class="bg-alabaster py-10 lg:py-16">
  <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      currentPathname="/privacy-policy"
    />

    <header class="mb-8">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        Consent Version {SITE_CONFIG.consentVersion}
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
        Privacy Policy &amp; Medical Data Protection
      </h1>
    </header>

    <div
      class="border-hairline prose max-w-none rounded-2xl border bg-white p-6 prose-slate sm:p-10"
    >
      <h2>1. Purpose of Information Collection</h2>
      <p>
        Bondhu Care collects patient names, contact numbers, email addresses, country/state details,
        clinical symptoms, and voluntarily attached diagnostic reports solely to obtain medical
        opinions and coordinate hospital appointments requested by the patient or authorized family
        member.
      </p>

      <h2>2. Strict Storage &amp; Access Controls</h2>
      <p>
        Uploaded medical report attachments are stored in an isolated private object bucket and are
        never exposed on public URLs. Access is restricted to authenticated care coordination staff
        and logged in an audit trail whenever a medical document is viewed or downloaded.
      </p>

      <h2>3. Sharing With Accredited Hospitals</h2>
      <p>
        With your explicit form consent, your case summary and reports are shared exclusively with
        shortlisted JCI/NABH accredited hospitals and specialist physicians for the purpose of
        preparing your treatment opinion or Visa Invitation Letter. We do not sell, rent, or market
        patient information to third parties.
      </p>

      <h2>4. Deletion &amp; Correction Requests</h2>
      <p>
        You may request correction or permanent deletion of your inquiry records and attached
        medical reports at any time by writing to
        <strong>care@bondhucare.in</strong> with your case reference code.
      </p>
    </div>
  </div>
</article>
