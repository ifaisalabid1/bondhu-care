<script lang="ts">
  import "../styles/public.css";
  import ArrowDownRightIcon from "@lucide/svelte/icons/arrow-down-right";
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
  import AwardIcon from "@lucide/svelte/icons/award";
  import BadgeCheckIcon from "@lucide/svelte/icons/badge-check";
  import BookOpenIcon from "@lucide/svelte/icons/book-open";
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import CheckIcon from "@lucide/svelte/icons/check";
  import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import ClockIcon from "@lucide/svelte/icons/clock";
  import FileCheckIcon from "@lucide/svelte/icons/file-check";
  import FileUpIcon from "@lucide/svelte/icons/file-up";
  import GlobeIcon from "@lucide/svelte/icons/globe";
  import Globe2Icon from "@lucide/svelte/icons/globe-2";
  import HeartHandshakeIcon from "@lucide/svelte/icons/heart-handshake";
  import LandmarkIcon from "@lucide/svelte/icons/landmark";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import PaperclipIcon from "@lucide/svelte/icons/paperclip";
  import PlaneIcon from "@lucide/svelte/icons/plane";
  import PlaneLandingIcon from "@lucide/svelte/icons/plane-landing";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StarIcon from "@lucide/svelte/icons/star";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import UserCheckIcon from "@lucide/svelte/icons/user-check";
  import XIcon from "@lucide/svelte/icons/x";
  import { enhance } from "$app/forms";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import FaqAccordion from "#lib/components/public/FaqAccordion.svelte";
  import PublicShell from "#lib/components/public/PublicShell.svelte";
  import TurnstileWidget from "#lib/components/public/TurnstileWidget.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildFaqPageJsonLd, buildWebSiteJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { ActionData, PageData } from "./$types";

  const INDIAN_STATES = [
    "West Bengal",
    "Assam & North-East",
    "Bihar",
    "Odisha",
    "Jharkhand",
    "Uttar Pradesh",
    "Maharashtra",
    "Delhi NCR",
    "Tamil Nadu",
    "Karnataka",
    "Telangana",
    "Gujarat",
    "Rajasthan",
    "Kerala",
    "Madhya Pradesh",
    "Other Indian State"
  ] as const;

  const INTERNATIONAL_COUNTRIES = [
    "Bangladesh",
    "United Arab Emirates",
    "Oman",
    "Saudi Arabia",
    "Iraq",
    "Kenya",
    "Nigeria",
    "Tanzania",
    "Ethiopia",
    "Nepal",
    "Bhutan",
    "Sri Lanka",
    "United Kingdom",
    "United States",
    "Other Country"
  ] as const;

  const SPECIALTY_GROUPS: Record<string, "surgical" | "oncology-critical" | "specialized"> = {
    "cardiac-sciences": "oncology-critical",
    "oncology-cancer-care": "oncology-critical",
    neurosciences: "oncology-critical",
    "orthopedics-joint-replacement": "surgical",
    "organ-transplant": "surgical",
    gastroenterology: "surgical",
    "fertility-ivf": "specialized",
    "urology-nephrology": "specialized"
  };

  let { data, form }: { data: PageData; form: ActionData } = $props();

  const seoMeta = buildSeoMeta({
    title: "Bondhu Care | World-Class Medical Treatment in India, Guided Like Family",
    description:
      "Connect Indian and international patients with JCI & NABH accredited Indian hospitals and senior specialists. Free opinions, visa help, and 100% direct hospital billing.",
    pathname: "/",
    imageKey:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85"
  });

  const whatsappHeroHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello Bondhu Care, I would like a free medical opinion."
    )}`
  );
  const whatsappBannerHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello Bondhu Care, I need help choosing a hospital in India."
    )}`
  );

  let patientOrigin = $state<"indian" | "international">("indian");
  let countryCode = $state("+91");
  let locationValue = $state("");
  let patientName = $state("");
  let email = $state("");
  let phone = $state("");
  let preferredSpecialtyId = $state("");
  let preferredHospitalId = $state("");
  let preferredDoctorId = $state("");
  let visaNeeded = $state(true);
  let notes = $state("");
  let consentAccepted = $state(false);
  let attachedFiles = $state<File[]>([]);
  let submitting = $state(false);
  let submittedRefCode = $state<string | null>(null);
  let highlightRing = $state(false);
  let turnstileToken = $state("");
  let turnstileResetTrigger = $state(0);

  let specialtyFilter = $state<"all" | "surgical" | "oncology-critical" | "specialized">("all");
  let hospitalCityFilter = $state<string>("all");

  let hospitalsTrack: HTMLDivElement | undefined = $state();
  let doctorsTrack: HTMLDivElement | undefined = $state();
  let storiesTrack: HTMLDivElement | undefined = $state();

  $effect(() => {
    if (form?.values) {
      patientOrigin = form.values.patientOrigin === "international" ? "international" : "indian";
      countryCode = form.values.countryCode;
      locationValue = form.values.location;
      patientName = form.values.patientName;
      email = form.values.email;
      phone = form.values.phone;
      preferredSpecialtyId = form.values.preferredSpecialtyId;
      preferredHospitalId = form.values.preferredHospitalId;
      preferredDoctorId = form.values.preferredDoctorId;
      visaNeeded = form.values.visaNeeded;
      notes = form.values.notes;
    }
    if (form?.success && form.referenceCode) {
      submittedRefCode = form.referenceCode;
    }
  });

  const locationOptions = $derived(
    patientOrigin === "indian" ? INDIAN_STATES : INTERNATIONAL_COUNTRIES
  );

  const filteredSpecialties = $derived(
    specialtyFilter === "all"
      ? data.specialties
      : data.specialties.filter(
          (item) => (SPECIALTY_GROUPS[item.slug] ?? "specialized") === specialtyFilter
        )
  );

  const filteredHospitals = $derived(
    hospitalCityFilter === "all"
      ? data.hospitals
      : data.hospitals.filter((item) => item.citySlug === hospitalCityFilter)
  );

  function setPatientOrigin(origin: "indian" | "international") {
    patientOrigin = origin;
    locationValue = "";
    countryCode = origin === "indian" ? "+91" : "+880";
  }

  function triggerEnquiryScroll() {
    const section = document.getElementById("enquiry-section");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    highlightRing = false;
    requestAnimationFrame(() => {
      highlightRing = true;
    });
    setTimeout(() => {
      document.getElementById("patient-name")?.focus();
    }, 400);
  }

  function prefillEnquiry(options: {
    specialtyId?: string;
    hospitalId?: string;
    doctorId?: string;
    noteText?: string;
  }) {
    submittedRefCode = null;
    if (options.specialtyId) preferredSpecialtyId = options.specialtyId;
    if (options.hospitalId) preferredHospitalId = options.hospitalId;
    if (options.doctorId) preferredDoctorId = options.doctorId;
    if (options.noteText) notes = options.noteText;
    triggerEnquiryScroll();
  }

  function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const allowed = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
    const next = [...attachedFiles];

    for (const file of files) {
      if (allowed.has(file.type) && file.size <= 10 * 1024 * 1024 && next.length < 5) {
        next.push(file);
      }
    }

    attachedFiles = next;
    syncFileInput(input, next);
  }

  function removeAttachedFile(index: number) {
    const next = attachedFiles.filter((_, idx) => idx !== index);
    attachedFiles = next;
    const input = document.getElementById("report-upload") as HTMLInputElement | null;
    if (input) syncFileInput(input, next);
  }

  function syncFileInput(input: HTMLInputElement, files: File[]) {
    if (typeof DataTransfer === "undefined") return;
    const dt = new DataTransfer();
    for (const file of files) {
      dt.items.add(file);
    }
    input.files = dt.files;
  }

  function resetEnquiryForm() {
    submittedRefCode = null;
    patientName = "";
    email = "";
    phone = "";
    locationValue = "";
    preferredSpecialtyId = "";
    preferredHospitalId = "";
    preferredDoctorId = "";
    notes = "";
    consentAccepted = false;
    attachedFiles = [];
    turnstileResetTrigger += 1;
    const input = document.getElementById("report-upload") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  function scrollCarousel(track: HTMLDivElement | undefined, direction: -1 | 1) {
    if (!track) return;
    const distance = Math.max(track.clientWidth * 0.85, 320);
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  }
</script>

<SeoHead meta={seoMeta} />
<JsonLd
  schema={[
    buildWebSiteJsonLd(),
    buildFaqPageJsonLd(
      data.faqs.map((item) => ({ question: item.question, answerText: item.answerText }))
    )
  ]}
/>

<PublicShell>
  <!-- 1. Full-Bleed Cinematic Hero Section -->
  <section id="enquiry-section" class="bg-oxford relative overflow-hidden py-12 lg:py-16">
    <img
      src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1920&q=85"
      alt="Senior specialist consulting warmly with a patient in a modern Indian hospital"
      class="absolute inset-0 h-full w-full object-cover object-center"
    />
    <div
      class="from-oxford-dark/95 via-oxford/80 to-oxford/45 absolute inset-0 bg-gradient-to-r"
    ></div>

    <div class="relative z-10 mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <!-- Left Editorial Messaging -->
        <div class="text-white lg:col-span-7">
          <div
            class="text-terracotta-border mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md"
          >
            <span class="bg-terracotta size-2 rounded-full"></span>
            <span>India's Dedicated Medical Care Partner • JCI &amp; NABH Hospitals</span>
          </div>

          <h1
            class="font-editorial text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
          >
            World-Class Medical Treatment in India, Guided Like Family.
          </h1>

          <p class="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            We connect Indian and international patients with India's most respected specialists for
            free medical opinions and end-to-end hospital &amp; travel coordination. Bondhu Care
            charges zero fees—you pay 100% directly to the treating hospital.
          </p>

          <!-- Glass-Framed Clinical Highlight Strip -->
          <div
            class="mt-7 max-w-2xl rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg backdrop-blur-md sm:p-5"
          >
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div class="flex shrink-0 items-center gap-3 border-white/15 sm:border-r sm:pr-4">
                <img
                  src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=80"
                  alt="Bondhu Care Clinical Coordinator"
                  class="size-12 rounded-xl border border-white/30 object-cover object-top"
                />
                <div>
                  <p class="text-xs font-semibold text-white">Senior Care Desk</p>
                  <p class="text-terracotta-border text-[11px]">Verified Clinical Guidance</p>
                </div>
              </div>

              <div class="grid flex-1 grid-cols-3 gap-3">
                <div>
                  <p class="text-sm leading-tight font-bold text-white sm:text-base">₹0 Fee</p>
                  <p class="mt-0.5 text-[11px] text-slate-300">Facilitation Cost</p>
                </div>
                <div>
                  <p class="text-sm leading-tight font-bold text-white sm:text-base">100% Direct</p>
                  <p class="mt-0.5 text-[11px] text-slate-300">Hospital Billing</p>
                </div>
                <div>
                  <p class="text-sm leading-tight font-bold text-white sm:text-base">24 Hours</p>
                  <p class="mt-0.5 text-[11px] text-slate-300">Specialist Opinion</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-3.5">
            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- same-page anchor -->
            <a
              href="#specialties"
              class="text-oxford hover:bg-terracotta-tint inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold shadow-sm transition-colors"
            >
              <span>Explore Specialties</span>
              <ArrowDownRightIcon class="text-terracotta size-4" />
            </a>

            <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
            <a
              href={whatsappHeroHref}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <MessageCircleIcon class="text-terracotta-border size-4" />
              <span>WhatsApp Care Desk</span>
            </a>
            <!-- eslint-enable svelte/no-navigation-without-resolve -->
          </div>

          <p class="mt-6 flex items-center gap-2 text-xs text-slate-300/90">
            <GlobeIcon class="text-terracotta-border size-3.5 shrink-0" />
            <span>Assisting patients across India, Bangladesh, UAE, Oman, Kenya &amp; beyond</span>
          </p>
        </div>

        <!-- Right Column: Elevated Crisp White Floating Enquiry Form Card -->
        <div class="lg:col-span-5">
          <div
            id="enquiry-card"
            class={`border-terracotta rounded-2xl border-t-4 bg-white p-5 shadow-2xl transition-all duration-300 sm:p-6 ${
              highlightRing ? "form-highlight-ring" : ""
            }`}
          >
            <div class="mb-4">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-editorial text-oxford text-2xl font-bold">Free Medical Opinion</h2>
                <span
                  class="border-terracotta-border bg-terracotta-tint text-terracotta inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                >
                  <ClockIcon class="size-3" />
                  24-Hr Review
                </span>
              </div>
              <p class="text-ink-muted mt-0.5 text-xs">
                Receive a confidential treatment plan from senior Indian specialists.
              </p>
            </div>

            {#if submittedRefCode}
              <div class="space-y-4 py-6 text-center">
                <div
                  class="border-terracotta-border bg-terracotta-tint text-terracotta mx-auto flex size-14 items-center justify-center rounded-2xl border"
                >
                  <CheckCircle2Icon class="size-8" />
                </div>
                <div>
                  <span class="text-terracotta text-xs font-semibold tracking-wider uppercase">
                    Enquiry Confirmed
                  </span>
                  <h3 class="font-editorial text-oxford mt-1 text-2xl font-bold">
                    Our Care Desk Is Reviewing Your Case
                  </h3>
                </div>
                <div
                  class="border-hairline bg-slatemist text-ink-charcoal inline-block rounded-xl border px-4 py-2 text-xs"
                >
                  Case Reference ID:
                  <strong class="text-oxford font-mono text-sm">{submittedRefCode}</strong>
                </div>
                <p class="text-ink-muted mx-auto max-w-sm text-xs leading-relaxed sm:text-sm">
                  A senior care coordinator will reach out via WhatsApp, phone, or email shortly
                  with shortlisted specialist opinions and hospital options.
                </p>
                <div class="pt-1">
                  <button
                    type="button"
                    onclick={resetEnquiryForm}
                    class="text-cobalt hover:text-oxford text-xs font-semibold underline underline-offset-4"
                  >
                    Submit another enquiry
                  </button>
                </div>
              </div>
            {:else}
              <div
                class="border-hairline bg-slatemist mb-4 grid grid-cols-2 rounded-xl border p-1"
                role="tablist"
                aria-label="Patient Origin"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={patientOrigin === "indian"}
                  onclick={() => setPatientOrigin("indian")}
                  class={`rounded-lg px-3 py-2 text-xs transition-all sm:text-sm ${
                    patientOrigin === "indian"
                      ? "text-oxford bg-white font-semibold shadow-xs"
                      : "text-ink-muted hover:text-oxford font-medium"
                  }`}
                >
                  Indian Patient
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={patientOrigin === "international"}
                  onclick={() => setPatientOrigin("international")}
                  class={`rounded-lg px-3 py-2 text-xs transition-all sm:text-sm ${
                    patientOrigin === "international"
                      ? "text-oxford bg-white font-semibold shadow-xs"
                      : "text-ink-muted hover:text-oxford font-medium"
                  }`}
                >
                  International Patient
                </button>
              </div>

              <form
                method="POST"
                enctype="multipart/form-data"
                use:enhance={() => {
                  submitting = true;
                  return async ({ update }) => {
                    submitting = false;
                    turnstileResetTrigger += 1;
                    await update();
                  };
                }}
                class="space-y-3"
              >
                <input type="hidden" name="patientOrigin" value={patientOrigin} />
                <input type="hidden" name="preferredHospitalId" value={preferredHospitalId} />
                <input type="hidden" name="preferredDoctorId" value={preferredDoctorId} />
                <input
                  type="text"
                  name="website"
                  tabindex="-1"
                  autocomplete="off"
                  class="hidden"
                  aria-hidden="true"
                />

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      for="patient-name"
                      class="text-ink-charcoal mb-1 block text-xs font-semibold"
                    >
                      Full Name <span class="text-terracotta">*</span>
                    </label>
                    <input
                      id="patient-name"
                      name="patientName"
                      type="text"
                      required
                      bind:value={patientName}
                      placeholder="e.g., Subhashis Sen"
                      class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3 py-2 text-sm transition-all focus:ring-2 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      for="patient-location"
                      class="text-ink-charcoal mb-1 block text-xs font-semibold"
                    >
                      {patientOrigin === "indian" ? "Indian State / City" : "Patient Country"}
                      <span class="text-terracotta">*</span>
                    </label>
                    <select
                      id="patient-location"
                      name="location"
                      required
                      bind:value={locationValue}
                      class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border bg-white px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                    >
                      <option value="">
                        {patientOrigin === "indian" ? "Select State" : "Select Country"}
                      </option>
                      {#each locationOptions as opt (opt)}
                        <option value={opt}>{opt}</option>
                      {/each}
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      for="patient-phone"
                      class="text-ink-charcoal mb-1 block text-xs font-semibold"
                    >
                      Phone / WhatsApp <span class="text-terracotta">*</span>
                    </label>
                    <div class="flex">
                      <select
                        name="countryCode"
                        aria-label="Country Code"
                        bind:value={countryCode}
                        class="border-hairline bg-slatemist text-oxford rounded-l-xl border border-r-0 px-2 py-2 text-xs font-semibold focus:outline-none"
                      >
                        <option value="+91">+91</option>
                        <option value="+880">+880</option>
                        <option value="+971">+971</option>
                        <option value="+968">+968</option>
                        <option value="+254">+254</option>
                        <option value="+234">+234</option>
                        <option value="+977">+977</option>
                        <option value="+44">+44</option>
                        <option value="+1">+1</option>
                      </select>
                      <input
                        id="patient-phone"
                        name="phone"
                        type="tel"
                        required
                        bind:value={phone}
                        placeholder="98300 00000"
                        class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-r-xl border px-2.5 py-2 text-sm focus:ring-2 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      for="patient-email"
                      class="text-ink-charcoal mb-1 block text-xs font-semibold"
                    >
                      Email Address <span class="text-terracotta">*</span>
                    </label>
                    <input
                      id="patient-email"
                      name="email"
                      type="email"
                      required
                      bind:value={email}
                      placeholder="family@example.com"
                      class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3 py-2 text-sm transition-all focus:ring-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    for="patient-specialty"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    Medical Specialty
                  </label>
                  <select
                    id="patient-specialty"
                    name="preferredSpecialtyId"
                    bind:value={preferredSpecialtyId}
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border bg-white px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  >
                    <option value="">Any / Not Sure Yet</option>
                    {#each data.specialties as specialty (specialty.id)}
                      <option value={specialty.id}>{specialty.name}</option>
                    {/each}
                  </select>
                </div>

                {#if patientOrigin === "international"}
                  <label
                    class="border-terracotta-border bg-terracotta-tint flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5"
                  >
                    <input
                      type="checkbox"
                      name="visaNeeded"
                      bind:checked={visaNeeded}
                      class="text-oxford focus:ring-cobalt mt-0.5 rounded"
                    />
                    <span class="text-oxford text-xs leading-snug">
                      <strong>I need a Medical Visa Invitation Letter</strong> — Coordinate with the hospital
                      for official visa documentation.
                    </span>
                  </label>
                {/if}

                <div>
                  <label
                    for="patient-notes"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    Condition / Query <span class="text-terracotta">*</span>
                  </label>
                  <textarea
                    id="patient-notes"
                    name="notes"
                    rows="2"
                    required
                    minlength={10}
                    bind:value={notes}
                    placeholder="Briefly describe diagnosis, symptoms, or preferred hospital/doctor..."
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full resize-none rounded-xl border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  ></textarea>
                </div>

                <div>
                  <label
                    for="report-upload"
                    class="bg-alabaster hover:border-cobalt hover:bg-slatemist flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 transition-colors"
                  >
                    <PaperclipIcon class="text-cobalt size-4 shrink-0" />
                    <span class="text-ink-charcoal text-xs font-medium">
                      Attach Medical Reports
                      <span class="text-ink-muted font-normal">
                        (PDF, JPG, PNG • up to 5 files)
                      </span>
                    </span>
                    <input
                      id="report-upload"
                      name="reports"
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onchange={handleFileChange}
                      class="hidden"
                    />
                  </label>

                  {#if attachedFiles.length > 0}
                    <ul class="mt-2 flex flex-wrap gap-1.5">
                      {#each attachedFiles as file, idx (`${file.name}-${idx}`)}
                        <li
                          class="border-hairline bg-slatemist text-oxford inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium"
                        >
                          <FileCheckIcon class="text-cobalt size-3 shrink-0" />
                          <span class="max-w-[140px] truncate">{file.name}</span>
                          <button
                            type="button"
                            onclick={() => removeAttachedFile(idx)}
                            aria-label="Remove file"
                            class="text-ink-muted hover:text-terracotta"
                          >
                            <XIcon class="size-3" />
                          </button>
                        </li>
                      {/each}
                    </ul>
                  {/if}
                </div>

                <label
                  class="text-ink-muted flex cursor-pointer items-start gap-2 text-[11px] leading-snug"
                >
                  <input
                    type="checkbox"
                    name="consentAccepted"
                    required
                    bind:checked={consentAccepted}
                    class="border-hairline text-oxford focus:ring-cobalt mt-0.5 rounded"
                  />
                  <span>
                    I consent to Bondhu Care sharing my clinical details confidentially with
                    shortlisted accredited hospitals to prepare a treatment plan.
                  </span>
                </label>

                <TurnstileWidget bind:token={turnstileToken} resetTrigger={turnstileResetTrigger} />

                {#if form?.error}
                  <div
                    class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                  >
                    {form.error}
                  </div>
                {/if}

                <button
                  type="submit"
                  disabled={submitting}
                  class="bg-oxford hover:bg-oxford-dark flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-60"
                >
                  <span>{submitting ? "Submitting securely..." : "Get Free Treatment Plan"}</span>
                  <ArrowRightIcon class="size-4" />
                </button>

                <p class="text-ink-muted pt-0.5 text-center text-[11px]">
                  100% confidential • No spam • Pay hospital directly
                </p>
              </form>
            {/if}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 2. Zero-Fee / Direct-to-Hospital Trust Strip -->
  <section class="border-hairline border-b bg-white py-7">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div class="flex items-start gap-3.5">
          <div
            class="border-hairline bg-slatemist flex size-10 shrink-0 items-center justify-center rounded-xl border"
          >
            <AwardIcon class="text-oxford size-5" />
          </div>
          <div>
            <h3 class="text-oxford text-sm font-bold">NABH &amp; JCI Network</h3>
            <p class="text-ink-muted mt-0.5 text-xs">
              Exclusively accredited quaternary hospitals across India.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3.5">
          <div
            class="border-terracotta-border bg-terracotta-tint flex size-10 shrink-0 items-center justify-center rounded-xl border"
          >
            <LandmarkIcon class="text-terracotta size-5" />
          </div>
          <div>
            <h3 class="text-oxford text-sm font-bold">100% Direct Hospital Billing</h3>
            <p class="text-ink-muted mt-0.5 text-xs">
              Zero platform markup—settle all bills directly at the hospital.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3.5">
          <div
            class="border-hairline bg-slatemist flex size-10 shrink-0 items-center justify-center rounded-xl border"
          >
            <UserCheckIcon class="text-oxford size-5" />
          </div>
          <div>
            <h3 class="text-oxford text-sm font-bold">Dedicated Care Coordinator</h3>
            <p class="text-ink-muted mt-0.5 text-xs">
              One personal point of contact from report review to recovery.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3.5">
          <div
            class="border-hairline bg-slatemist flex size-10 shrink-0 items-center justify-center rounded-xl border"
          >
            <PlaneLandingIcon class="text-oxford size-5" />
          </div>
          <div>
            <h3 class="text-oxford text-sm font-bold">End-to-End Travel &amp; Visa</h3>
            <p class="text-ink-muted mt-0.5 text-xs">
              Visa invitation letters, airport pickup &amp; nearby family stays.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. Medical Specialties Grid -->
  <section id="specialties" class="bg-alabaster py-16 lg:py-24">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Centers of Clinical Excellence
          </span>
          <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
            Specialized Care Across Major Medical Disciplines
          </h2>
          <p class="text-ink-muted mt-2.5 text-sm sm:text-base">
            Connect directly with sub-specialty departments at India's premier hospitals for
            unbiased treatment plans.
          </p>
        </div>

        <div class="flex flex-wrap gap-2" role="tablist" aria-label="Filter Specialties">
          {#each [{ key: "all", label: "All" }, { key: "surgical", label: "Surgical" }, { key: "oncology-critical", label: "Oncology & Critical" }, { key: "specialized", label: "Specialized" }] as tab (tab.key)}
            <button
              type="button"
              onclick={() => (specialtyFilter = tab.key as typeof specialtyFilter)}
              class={`rounded-xl px-4 py-2 text-xs transition-all sm:text-sm ${
                specialtyFilter === tab.key
                  ? "bg-oxford font-semibold text-white"
                  : "border-hairline text-ink-charcoal hover:border-cobalt border bg-white font-medium"
              }`}
            >
              {tab.label}
            </button>
          {/each}
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {#each filteredSpecialties as specialty (specialty.id)}
          {@const imgSrc = mediaUrl(specialty.heroImageKey, {
            width: 800,
            height: 500,
            fit: "cover"
          })}
          <article
            class="group border-hairline hover:border-cobalt/40 hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all duration-300"
          >
            <a
              href={resolve(`/specialties/${specialty.slug}` as "/")}
              class="bg-slatemist relative aspect-16/10 overflow-hidden"
            >
              {#if imgSrc}
                <img
                  src={imgSrc}
                  alt={specialty.name}
                  loading="lazy"
                  class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              {:else}
                <div class="text-oxford flex h-full w-full items-center justify-center">
                  <StethoscopeIcon class="size-10 opacity-40" />
                </div>
              {/if}
              <div
                class="from-oxford/45 absolute inset-0 bg-gradient-to-t via-transparent to-transparent"
              ></div>
            </a>
            <div class="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3
                  class="font-editorial text-oxford group-hover:text-cobalt text-lg font-semibold transition-colors sm:text-xl"
                >
                  <a href={resolve(`/specialties/${specialty.slug}` as "/")}>{specialty.name}</a>
                </h3>
                {#if specialty.shortDescription}
                  <p class="text-ink-muted mt-2 text-xs leading-relaxed">
                    {specialty.shortDescription}
                  </p>
                {/if}
              </div>
              <div class="border-hairline mt-4 flex items-center justify-between border-t pt-3.5">
                <button
                  type="button"
                  onclick={() => prefillEnquiry({ specialtyId: specialty.id })}
                  class="text-cobalt hover:text-oxford inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                >
                  <span>Request Free Opinion</span>
                  <ArrowRightIcon
                    class="size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <!-- 4. Partner Hospitals Carousel with Live City Filters -->
  <section id="hospitals" class="border-hairline border-y bg-white py-16 lg:py-24">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Accredited Partner Network
          </span>
          <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
            Leading JCI &amp; NABH Hospitals in India
          </h2>
          <p class="text-ink-muted mt-2.5 text-sm sm:text-base">
            Every partner hospital is vetted for clinical outcomes, international patient desks, and
            transparent direct billing.
          </p>
        </div>

        <div class="flex items-center gap-2.5 self-start lg:self-end">
          <button
            type="button"
            onclick={() => scrollCarousel(hospitalsTrack, -1)}
            aria-label="Previous hospitals"
            class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
          >
            <ChevronLeftIcon class="size-5" />
          </button>
          <button
            type="button"
            onclick={() => scrollCarousel(hospitalsTrack, 1)}
            aria-label="Next hospitals"
            class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
          >
            <ChevronRightIcon class="size-5" />
          </button>
        </div>
      </div>

      <div class="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onclick={() => (hospitalCityFilter = "all")}
          class={`rounded-full px-3.5 py-1.5 text-xs transition-all sm:text-sm ${
            hospitalCityFilter === "all"
              ? "bg-oxford font-semibold text-white"
              : "border-hairline bg-alabaster text-ink-charcoal hover:border-cobalt border font-medium"
          }`}
        >
          All Cities
        </button>
        {#each data.cities as city (city.id)}
          <button
            type="button"
            onclick={() => (hospitalCityFilter = city.slug)}
            class={`rounded-full px-3.5 py-1.5 text-xs transition-all sm:text-sm ${
              hospitalCityFilter === city.slug
                ? "bg-oxford font-semibold text-white"
                : "border-hairline bg-alabaster text-ink-charcoal hover:border-cobalt border font-medium"
            }`}
          >
            {city.name}
          </button>
        {/each}
      </div>

      <div
        bind:this={hospitalsTrack}
        class="flex snap-x snap-mandatory [scrollbar-width:thin] gap-6 overflow-x-auto pb-4"
      >
        {#each filteredHospitals as hospital (hospital.id)}
          {@const imgSrc = mediaUrl(hospital.heroImageKey, {
            width: 800,
            height: 500,
            fit: "cover"
          })}
          <article
            class="border-hairline bg-alabaster hover:border-cobalt/40 hover:shadow-soft flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border transition-all sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
          >
            <a
              href={resolve(`/hospitals/${hospital.slug}` as "/")}
              class="bg-slatemist relative aspect-16/10 overflow-hidden"
            >
              {#if imgSrc}
                <img
                  src={imgSrc}
                  alt={hospital.name}
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
              {:else}
                <div class="text-oxford flex h-full w-full items-center justify-center">
                  <Building2Icon class="size-10 opacity-40" />
                </div>
              {/if}
              {#if hospital.accreditations.length > 0}
                <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  {#each hospital.accreditations.slice(0, 3) as acc (acc)}
                    <span
                      class="text-oxford rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold shadow-xs"
                    >
                      {acc} Accredited
                    </span>
                  {/each}
                </div>
              {/if}
            </a>

            <div class="flex flex-1 flex-col justify-between bg-white p-5">
              <div>
                <div class="text-ink-muted mb-1.5 flex items-center justify-between text-xs">
                  <span class="text-cobalt inline-flex items-center gap-1 font-semibold">
                    <MapPinIcon class="text-terracotta size-3.5" />
                    {hospital.cityName}
                  </span>
                  {#if hospital.bedCount}
                    <span>{hospital.bedCount} Beds</span>
                  {/if}
                </div>
                <h3
                  class="font-editorial text-oxford text-lg leading-snug font-semibold sm:text-xl"
                >
                  <a
                    href={resolve(`/hospitals/${hospital.slug}` as "/")}
                    class="hover:text-cobalt transition-colors"
                  >
                    {hospital.name}
                  </a>
                </h3>
                {#if hospital.tagline}
                  <p class="text-ink-muted mt-2 text-xs leading-relaxed">{hospital.tagline}</p>
                {/if}
              </div>
              <div class="border-hairline mt-5 flex items-center justify-between border-t pt-3.5">
                <span class="text-ink-muted text-[11px] font-medium">Direct Hospital Billing</span>
                <button
                  type="button"
                  onclick={() =>
                    prefillEnquiry({
                      hospitalId: hospital.id,
                      noteText: `Interested in treatment at ${hospital.name} (${hospital.cityName}).`
                    })}
                  class="text-cobalt hover:text-oxford inline-flex items-center gap-1 text-xs font-semibold"
                >
                  <span>Enquire for Hospital</span>
                  <ArrowRightIcon class="size-3.5" />
                </button>
              </div>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <!-- 5. Senior Specialists Carousel -->
  <section id="doctors" class="bg-slatemist py-16 lg:py-24">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div class="max-w-2xl">
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Clinical Leadership
          </span>
          <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
            Consult India's Senior Specialists
          </h2>
          <p class="text-ink-muted mt-2.5 text-sm sm:text-base">
            Request an independent medical opinion from department heads and fellowship-trained
            surgeons before you travel.
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            onclick={() => scrollCarousel(doctorsTrack, -1)}
            aria-label="Previous doctors"
            class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
          >
            <ChevronLeftIcon class="size-5" />
          </button>
          <button
            type="button"
            onclick={() => scrollCarousel(doctorsTrack, 1)}
            aria-label="Next doctors"
            class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
          >
            <ChevronRightIcon class="size-5" />
          </button>
        </div>
      </div>

      <div
        bind:this={doctorsTrack}
        class="flex snap-x snap-mandatory [scrollbar-width:thin] gap-6 overflow-x-auto pb-4"
      >
        {#each data.doctors as doctor (doctor.id)}
          {@const imgSrc = mediaUrl(doctor.photoKey, { width: 900, height: 1100, fit: "cover" })}
          <article
            class="group border-hairline hover:border-cobalt/40 flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:shadow-card sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
          >
            <a
              href={resolve(`/doctors/${doctor.slug}` as "/")}
              class="bg-slatemist relative h-80 w-full overflow-hidden sm:h-96"
            >
              {#if imgSrc}
                <img
                  src={imgSrc}
                  alt={`${doctor.name} - ${doctor.designation}`}
                  loading="lazy"
                  class="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              {:else}
                <div class="text-oxford flex h-full w-full items-center justify-center">
                  <StethoscopeIcon class="size-12 opacity-40" />
                </div>
              {/if}
              <div
                class="from-oxford-dark/85 via-oxford/15 absolute inset-0 bg-gradient-to-t to-transparent"
              ></div>
              <div
                class="absolute inset-x-4 bottom-3.5 flex flex-wrap items-center justify-between gap-2"
              >
                <span
                  class="text-oxford rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold shadow-xs"
                >
                  {doctor.experienceYears != null
                    ? `${doctor.experienceYears}+ Yrs Exp`
                    : "Senior Specialist"}
                </span>
                {#if doctor.languagesSpoken.length > 0}
                  <span
                    class="bg-terracotta max-w-[60%] truncate rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-xs"
                  >
                    {doctor.languagesSpoken.slice(0, 2).join(" • ")}
                  </span>
                {/if}
              </div>
            </a>

            <div class="flex flex-1 flex-col justify-between p-5">
              <div class="space-y-2.5">
                <div>
                  <h3 class="font-editorial text-oxford text-xl leading-snug font-bold">
                    <a
                      href={resolve(`/doctors/${doctor.slug}` as "/")}
                      class="hover:text-cobalt transition-colors"
                    >
                      {doctor.name}
                    </a>
                  </h3>
                  {#if doctor.qualifications}
                    <p class="text-cobalt mt-0.5 text-xs font-semibold">{doctor.qualifications}</p>
                  {/if}
                </div>

                {#if doctor.designation}
                  <p class="text-ink-charcoal text-xs font-semibold">{doctor.designation}</p>
                {/if}

                {#if doctor.primaryHospitalName}
                  <p class="text-ink-muted flex items-start gap-1.5 text-xs">
                    <Building2Icon class="text-terracotta mt-0.5 size-3.5 shrink-0" />
                    <span>
                      {doctor.primaryHospitalName}{doctor.cityName ? `, ${doctor.cityName}` : ""}
                    </span>
                  </p>
                {/if}
              </div>

              <div class="mt-5">
                <button
                  type="button"
                  onclick={() =>
                    prefillEnquiry({
                      doctorId: doctor.id,
                      noteText: `Requesting opinion from ${doctor.name}${
                        doctor.primaryHospitalName ? ` (${doctor.primaryHospitalName})` : ""
                      }.`
                    })}
                  class="bg-oxford hover:bg-oxford-dark inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-all sm:text-sm"
                >
                  <span>Request Free Opinion</span>
                  <ArrowRightIcon class="size-4" />
                </button>
              </div>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <!-- 6. 4-Step Patient Care Journey & Domestic/International Support -->
  <section id="how-it-works" class="border-hairline border-y bg-white py-16 lg:py-24">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="mx-auto mb-14 max-w-2xl text-center">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Structured, Transparent Care
        </span>
        <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
          How Bondhu Care Guides Your Journey
        </h2>
        <p class="text-ink-muted mt-3 text-sm sm:text-base">
          From your first clinical report review to safe recovery back home, a dedicated coordinator
          stands beside your family.
        </p>
      </div>

      <div class="relative mb-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div class="bg-hairline absolute top-9 right-[12%] left-[12%] hidden h-px lg:block"></div>

        <div class="border-hairline bg-alabaster relative z-10 rounded-2xl border p-6">
          <div
            class="bg-oxford mb-5 flex size-12 items-center justify-center rounded-xl text-white shadow-xs"
          >
            <FileUpIcon class="size-5" />
          </div>
          <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
            Step 01
          </span>
          <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">Share Reports</h3>
          <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
            Upload your medical records securely online or via WhatsApp. Our clinical team reviews
            your case confidentially at zero cost.
          </p>
        </div>

        <div class="border-hairline bg-alabaster relative z-10 rounded-2xl border p-6">
          <div
            class="bg-oxford mb-5 flex size-12 items-center justify-center rounded-xl text-white shadow-xs"
          >
            <StethoscopeIcon class="size-5" />
          </div>
          <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
            Step 02
          </span>
          <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">
            Free Specialist Opinion
          </h3>
          <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
            Receive independent clinical treatment plans and a shortlist of accredited hospitals
            &amp; senior doctors within 24–48 hours.
          </p>
        </div>

        <div class="border-hairline bg-alabaster relative z-10 rounded-2xl border p-6">
          <div
            class="bg-oxford mb-5 flex size-12 items-center justify-center rounded-xl text-white shadow-xs"
          >
            <PlaneIcon class="size-5" />
          </div>
          <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
            Step 03
          </span>
          <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">
            Visa, Travel &amp; Admission
          </h3>
          <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
            We coordinate hospital Visa Invitation Letters, airport pickup, nearby family
            accommodation, and priority OPD slots.
          </p>
        </div>

        <div class="border-hairline bg-alabaster relative z-10 rounded-2xl border p-6">
          <div
            class="bg-oxford mb-5 flex size-12 items-center justify-center rounded-xl text-white shadow-xs"
          >
            <HeartHandshakeIcon class="size-5" />
          </div>
          <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
            Step 04
          </span>
          <h3 class="font-editorial text-oxford mt-1 text-xl font-semibold">
            Treatment &amp; Follow-Up
          </h3>
          <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
            Settle bills 100% directly at the hospital counter, with on-ground assistance and
            post-discharge tele-consultations.
          </p>
        </div>
      </div>

      <div id="international-support" class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div class="border-hairline bg-alabaster rounded-2xl border p-6 sm:p-8">
          <div class="mb-4 flex items-center gap-3">
            <div
              class="border-hairline text-oxford flex size-10 items-center justify-center rounded-xl border bg-white"
            >
              <MapPinIcon class="text-terracotta size-5" />
            </div>
            <div>
              <span class="text-terracotta text-[11px] font-bold tracking-wider uppercase">
                Across All Indian States
              </span>
              <h3 class="font-editorial text-oxford text-xl font-semibold">
                For Domestic Indian Patients
              </h3>
            </div>
          </div>
          <ul class="text-ink-charcoal space-y-2.5 text-sm">
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-cobalt mt-0.5 size-4 shrink-0" />
              <span>
                Inter-city treatment coordination for families traveling from Tier-2 &amp; Tier-3
                towns.
              </span>
            </li>
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-cobalt mt-0.5 size-4 shrink-0" />
              <span>
                Priority OPD consultations &amp; pre-planned admission slots to minimize waiting
                days.
              </span>
            </li>
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-cobalt mt-0.5 size-4 shrink-0" />
              <span>
                Verified, clean family guesthouses within walking distance of the hospital.
              </span>
            </li>
          </ul>
        </div>

        <div class="bg-oxford rounded-2xl p-6 text-white sm:p-8">
          <div class="mb-4 flex items-center gap-3">
            <div
              class="text-terracotta-border flex size-10 items-center justify-center rounded-xl bg-white/10"
            >
              <Globe2Icon class="size-5" />
            </div>
            <div>
              <span class="text-terracotta-border text-[11px] font-bold tracking-wider uppercase">
                Bangladesh • Middle East • Africa • SAARC
              </span>
              <h3 class="font-editorial text-xl font-semibold text-white">
                For International Patients
              </h3>
            </div>
          </div>
          <ul class="space-y-2.5 text-sm text-slate-200">
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-terracotta-border mt-0.5 size-4 shrink-0" />
              <span>
                Official Medical Visa Invitation Letters (VIL) issued rapidly through partner
                hospitals.
              </span>
            </li>
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-terracotta-border mt-0.5 size-4 shrink-0" />
              <span>
                Airport pickup, local SIM/currency guidance, and FRRO registration support.
              </span>
            </li>
            <li class="flex items-start gap-2.5">
              <CheckIcon class="text-terracotta-border mt-0.5 size-4 shrink-0" />
              <span>
                Dedicated on-ground companion &amp; hospital interpreter coordination during your
                stay.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- 7. Indian Medical Hubs Grid -->
  <section id="cities" class="bg-alabaster py-16 lg:py-24">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="mb-10 max-w-2xl">
        <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
          Premier Healthcare Hubs
        </span>
        <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
          Top Medical Destinations in India
        </h2>
        <p class="text-ink-muted mt-2.5 text-sm sm:text-base">
          Select a medical hub based on clinical specialization, flight connectivity, and family
          convenience.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.cities as city (city.id)}
          {@const imgSrc = mediaUrl(city.heroImageKey, { width: 800, height: 450, fit: "cover" })}
          <a
            href={resolve(`/cities/${city.slug}` as "/")}
            class="group border-hairline hover:shadow-soft relative overflow-hidden rounded-2xl border bg-white shadow-xs transition-all"
          >
            <div class="bg-slatemist relative h-44 overflow-hidden">
              {#if imgSrc}
                <img
                  src={imgSrc}
                  alt={`${city.name} Medical Hub`}
                  loading="lazy"
                  class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              {/if}
              <div
                class="from-oxford-dark/80 via-oxford/20 absolute inset-0 bg-gradient-to-t to-transparent"
              ></div>
              <div class="absolute inset-x-4 bottom-3.5 flex items-end justify-between text-white">
                <h3 class="font-editorial text-2xl font-semibold">{city.name}</h3>
                <span
                  class="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs"
                >
                  {city.hospitalCount}
                  {city.hospitalCount === 1 ? "Hospital" : "Hospitals"}
                </span>
              </div>
            </div>
            <div class="p-4 sm:p-5">
              <p class="text-ink-muted text-xs leading-relaxed sm:text-sm">
                {city.shortDescription}
              </p>
            </div>
          </a>
        {/each}
      </div>
    </div>
  </section>

  <!-- 8. Verified Patient Stories Carousel -->
  {#if data.testimonials.length > 0}
    <section id="stories" class="border-hairline border-y bg-white py-16 lg:py-24">
      <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <div class="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div class="max-w-2xl">
            <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
              Real Recovery Journeys
            </span>
            <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
              Trusted by Families Across India &amp; Abroad
            </h2>
          </div>

          <div class="flex items-center gap-2.5">
            <button
              type="button"
              onclick={() => scrollCarousel(storiesTrack, -1)}
              aria-label="Previous stories"
              class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
            >
              <ChevronLeftIcon class="size-5" />
            </button>
            <button
              type="button"
              onclick={() => scrollCarousel(storiesTrack, 1)}
              aria-label="Next stories"
              class="border-hairline hover:border-oxford hover:text-oxford flex size-10 items-center justify-center rounded-xl border bg-white transition-colors"
            >
              <ChevronRightIcon class="size-5" />
            </button>
          </div>
        </div>

        <div
          bind:this={storiesTrack}
          class="flex snap-x snap-mandatory [scrollbar-width:thin] gap-6 overflow-x-auto pb-4"
        >
          {#each data.testimonials as story (story.id)}
            <article
              class="border-hairline bg-alabaster flex w-[88%] shrink-0 snap-start flex-col justify-between rounded-2xl border p-6 md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <div>
                <div class="mb-4 flex items-center justify-between gap-2">
                  <span
                    class="border-terracotta-border bg-terracotta-tint text-terracotta rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                  >
                    {story.treatmentName ?? "Medical Care"}
                  </span>
                  <div
                    class="text-terracotta flex items-center gap-0.5"
                    aria-label="5 out of 5 stars"
                  >
                    <StarIcon class="size-3.5 fill-current" />
                    <StarIcon class="size-3.5 fill-current" />
                    <StarIcon class="size-3.5 fill-current" />
                    <StarIcon class="size-3.5 fill-current" />
                    <StarIcon class="size-3.5 fill-current" />
                  </div>
                </div>
                <p class="text-ink-charcoal text-sm leading-relaxed">“{story.quote}”</p>
              </div>

              <div class="border-hairline mt-6 flex items-center justify-between border-t pt-4">
                <div>
                  <div class="font-editorial text-oxford text-base font-bold">
                    {story.patientName}
                  </div>
                  <div class="text-ink-muted text-xs">
                    {story.patientCountry}{story.hospitalName ? ` • ${story.hospitalName}` : ""}
                  </div>
                </div>
                <span class="text-cobalt inline-flex items-center gap-1 text-[11px] font-semibold">
                  <BadgeCheckIcon class="size-3.5" />
                  Verified
                </span>
              </div>
            </article>
          {/each}
        </div>
      </div>
    </section>
  {/if}

  <!-- 9. Patient Guides & Educational Articles -->
  {#if data.guides.length > 0}
    <section id="guides" class="bg-slatemist py-16 lg:py-24">
      <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <div class="mb-10 max-w-2xl">
          <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
            Patient Education
          </span>
          <h2 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl">
            Practical Guides for Your Medical Journey
          </h2>
          <p class="text-ink-muted mt-2.5 text-sm sm:text-base">
            Clear, jargon-free checklists prepared by our care coordination desk to help you plan
            with confidence.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          {#each data.guides as guide (guide.id)}
            {@const imgSrc = mediaUrl(guide.coverImageKey, {
              width: 800,
              height: 500,
              fit: "cover"
            })}
            <article
              class="group border-hairline hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all"
            >
              <a
                href={resolve(`/guides/${guide.slug}` as "/")}
                class="bg-slatemist aspect-16/10 overflow-hidden"
              >
                {#if imgSrc}
                  <img
                    src={imgSrc}
                    alt={guide.title}
                    loading="lazy"
                    class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                {/if}
              </a>
              <div class="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div class="mb-2.5 flex items-center justify-between text-xs">
                    <span
                      class="border-terracotta-border bg-terracotta-tint text-terracotta rounded-full border px-2.5 py-0.5 font-semibold"
                    >
                      {guide.specialtyName ?? "Patient Guide"}
                    </span>
                    <span class="text-ink-muted">{guide.readingTimeMinutes} min read</span>
                  </div>
                  <h3
                    class="font-editorial text-oxford group-hover:text-cobalt text-lg leading-snug font-semibold transition-colors sm:text-xl"
                  >
                    <a href={resolve(`/guides/${guide.slug}` as "/")}>{guide.title}</a>
                  </h3>
                  {#if guide.excerpt}
                    <p class="text-ink-muted mt-2 text-xs leading-relaxed sm:text-sm">
                      {guide.excerpt}
                    </p>
                  {/if}
                </div>
                <div class="border-hairline mt-5 border-t pt-3.5">
                  <a
                    href={resolve(`/guides/${guide.slug}` as "/")}
                    class="text-cobalt hover:text-oxford inline-flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <span>Read Guide</span>
                    <BookOpenIcon class="size-3.5" />
                  </a>
                </div>
              </div>
            </article>
          {/each}
        </div>
      </div>
    </section>
  {/if}

  <!-- 10. Frequently Asked Questions -->
  {#if data.faqs.length > 0}
    <section id="faqs" class="border-hairline border-t bg-white py-16 lg:py-24">
      <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <FaqAccordion items={data.faqs} centered={true} />
      </div>
    </section>
  {/if}

  <!-- 11. Final Sober Oxford Conversion Banner -->
  <section class="bg-oxford py-16 text-white lg:py-20">
    <div class="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
      <span
        class="text-terracotta-border mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold"
      >
        <ShieldCheckIcon class="text-terracotta size-3.5" />
        ₹0 Facilitation Fee • 100% Direct Hospital Billing
      </span>
      <h2 class="font-editorial text-3xl leading-tight font-semibold sm:text-4xl">
        Need a Second Opinion or Help Choosing the Right Hospital in India?
      </h2>
      <p class="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
        Speak directly with a Bondhu Care coordinator today. We will review your reports, shortlist
        accredited specialists, and guide your family every step of the way.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onclick={triggerEnquiryScroll}
          class="text-oxford hover:bg-terracotta-tint inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold transition-colors"
        >
          <span>Get Free Treatment Plan</span>
          <ArrowUpRightIcon class="text-terracotta size-4" />
        </button>

        <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
        <a
          href={whatsappBannerHref}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
        >
          <MessageCircleIcon class="text-terracotta-border size-4" />
          <span>Chat on WhatsApp</span>
        </a>
        <!-- eslint-enable svelte/no-navigation-without-resolve -->
      </div>
    </div>
  </section>
</PublicShell>
