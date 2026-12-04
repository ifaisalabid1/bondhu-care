<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { buildSeoMeta } from "#lib/seo/meta.js";

  const seoMeta = buildSeoMeta({
    title: "Indian Medical Visa (M-Visa & e-Medical Visa) Guide",
    description:
      "Required documents for an Indian Medical Visa, hospital Visa Invitation Letters (VIL), Medical Attendant Visas (MX-Visa), and FRRO arrival registration.",
    pathname: "/medical-visa"
  });
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-16">
  <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Medical Visa" }]}
      currentPathname="/medical-visa"
    />

    <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
      Official Travel Documentation
    </span>
    <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
      Indian Medical Visa Guide
    </h1>
    <p class="text-ink-charcoal mt-4 text-base leading-relaxed sm:text-lg">
      International patients visiting India for specialized medical treatment travel on an Indian
      Medical Visa (M-Visa) or e-Medical Visa, accompanied by up to two Medical Attendants
      (MX-Visa).
    </p>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
    <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
      <h2 class="font-editorial text-oxford text-2xl font-semibold">Required Document Checklist</h2>
      <ul class="text-ink-charcoal mt-4 space-y-3 text-sm">
        <li class="flex items-start gap-2.5">
          <CheckCircle2Icon class="text-terracotta mt-0.5 size-4 shrink-0" />
          <span>Valid passport with at least 6 months remaining validity and two blank pages.</span>
        </li>
        <li class="flex items-start gap-2.5">
          <CheckCircle2Icon class="text-terracotta mt-0.5 size-4 shrink-0" />
          <span>
            Official <strong>Visa Invitation Letter (VIL)</strong> issued by a recognized Indian hospital
            addressed to the Indian High Commission / Embassy in your country.
          </span>
        </li>
        <li class="flex items-start gap-2.5">
          <CheckCircle2Icon class="text-terracotta mt-0.5 size-4 shrink-0" />
          <span>Copies of recent diagnostic reports or local physician referral summary.</span>
        </li>
        <li class="flex items-start gap-2.5">
          <CheckCircle2Icon class="text-terracotta mt-0.5 size-4 shrink-0" />
          <span>
            Passport details for up to two accompanying blood-relative attendants applying for
            Medical Attendant Visas (MX-Visa).
          </span>
        </li>
      </ul>
    </div>

    <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-8">
      <div class="flex items-start gap-3">
        <FileTextIcon class="text-cobalt mt-1 size-5 shrink-0" />
        <div>
          <h2 class="font-editorial text-oxford text-2xl font-semibold">
            How Bondhu Care Helps Issue Your VIL
          </h2>
          <p class="text-ink-charcoal mt-2 text-sm leading-relaxed">
            Once you select your preferred partner hospital after reviewing specialist opinions,
            simply share clear passport copies for the patient and attendants. Our coordinator
            submits them directly to the hospital's International Patient Desk—typically issuing the
            official VIL within 24–48 hours at zero facilitation fee.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-oxford rounded-2xl p-6 text-white sm:p-8">
      <h2 class="font-editorial text-2xl font-semibold">Need a Visa Invitation Letter?</h2>
      <p class="mt-2 text-sm text-slate-300">
        Submit your medical reports now and tick “I need a Medical Visa Invitation Letter” on the
        international patient form.
      </p>
      <a
        href={resolve("/get-opinion" as "/")}
        class="text-oxford hover:bg-terracotta-tint mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold"
      >
        <span>Start Free Medical Opinion</span>
        <ArrowRightIcon class="text-terracotta size-4" />
      </a>
    </div>
  </div>
</section>
