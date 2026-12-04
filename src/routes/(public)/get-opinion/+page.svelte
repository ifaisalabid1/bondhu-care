<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
  import ClockIcon from "@lucide/svelte/icons/clock";
  import FileCheckIcon from "@lucide/svelte/icons/file-check";
  import LandmarkIcon from "@lucide/svelte/icons/landmark";
  import LockIcon from "@lucide/svelte/icons/lock";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import PaperclipIcon from "@lucide/svelte/icons/paperclip";
  import PlaneLandingIcon from "@lucide/svelte/icons/plane-landing";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import XIcon from "@lucide/svelte/icons/x";
  import { enhance } from "$app/forms";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import TurnstileWidget from "#lib/components/public/TurnstileWidget.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { SITE_CONFIG } from "#lib/config/site.js";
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

  let { data, form }: { data: PageData; form: ActionData } = $props();

  const seoMeta = buildSeoMeta({
    title: "Get a Free Medical Opinion & Treatment Plan",
    description:
      "Upload medical reports securely for a free specialist opinion from JCI & NABH accredited Indian hospitals. ₹0 facilitation fee and 100% direct hospital billing.",
    pathname: "/get-opinion"
  });

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      data.prefill.contextLabel
        ? `Hello Bondhu Care, I would like a free medical opinion regarding ${data.prefill.contextLabel}.`
        : "Hello Bondhu Care, I would like a free medical opinion for treatment in India."
    )}`
  );

  let patientOrigin = $state<"indian" | "international">("indian");
  let countryCode = $state("+91");
  let patientName = $state("");
  let email = $state("");
  let phone = $state("");
  let whatsappNumber = $state("");
  let indianState = $state("");
  let intlCountry = $state("");
  let preferredCityId = $state("");
  let preferredSpecialtyId = $state("");
  let preferredTreatmentId = $state("");
  let preferredHospitalId = $state("");
  let preferredDoctorId = $state("");
  let visaNeeded = $state(true);
  let notes = $state("");
  let consentAccepted = $state(false);
  let attachedFiles = $state<File[]>([]);
  let fileClientError = $state<string | null>(null);
  let submitting = $state(false);
  let submittedRefCode = $state<string | null>(null);
  let submittedAttachmentCount = $state(0);
  let turnstileToken = $state("");
  let turnstileResetTrigger = $state(0);

  $effect(() => {
    if (!form?.values) {
      if (!preferredCityId && data.prefill.preferredCityId) {
        preferredCityId = data.prefill.preferredCityId;
      }
      if (!preferredHospitalId && data.prefill.preferredHospitalId) {
        preferredHospitalId = data.prefill.preferredHospitalId;
      }
      if (!preferredDoctorId && data.prefill.preferredDoctorId) {
        preferredDoctorId = data.prefill.preferredDoctorId;
      }
      if (!preferredSpecialtyId && data.prefill.preferredSpecialtyId) {
        preferredSpecialtyId = data.prefill.preferredSpecialtyId;
      }
      if (!preferredTreatmentId && data.prefill.preferredTreatmentId) {
        preferredTreatmentId = data.prefill.preferredTreatmentId;
      }
    }
  });

  $effect(() => {
    if (form?.values) {
      patientOrigin = form.values.patientOrigin === "international" ? "international" : "indian";
      countryCode = form.values.countryCode;
      patientName = form.values.patientName;
      email = form.values.email;
      phone = form.values.phone;
      whatsappNumber = form.values.whatsappNumber;
      indianState = form.values.indianState;
      intlCountry = form.values.intlCountry;
      preferredCityId = form.values.preferredCityId;
      preferredSpecialtyId = form.values.preferredSpecialtyId;
      preferredTreatmentId = form.values.preferredTreatmentId;
      preferredHospitalId = form.values.preferredHospitalId;
      preferredDoctorId = form.values.preferredDoctorId;
      visaNeeded = form.values.visaNeeded;
      notes = form.values.notes;
    }
    if (form?.success && form.referenceCode) {
      submittedRefCode = form.referenceCode;
      submittedAttachmentCount = form.attachmentCount ?? 0;
    }
  });

  function setPatientOrigin(origin: "indian" | "international") {
    patientOrigin = origin;
    countryCode = origin === "indian" ? "+91" : "+880";
  }

  function formatBytes(bytes: number): string {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const allowed = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
    const next = [...attachedFiles];
    fileClientError = null;

    for (const file of files) {
      if (!allowed.has(file.type)) {
        fileClientError = `"${file.name}" skipped — only PDF, JPG, PNG, or WebP files are accepted.`;
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        fileClientError = `"${file.name}" exceeds the 10 MB per-file limit.`;
        continue;
      }
      if (next.length >= 5) {
        fileClientError = "Maximum of 5 medical report files allowed per inquiry.";
        break;
      }
      next.push(file);
    }

    attachedFiles = next;
    syncFileInput(input, next);
  }

  function removeAttachedFile(index: number) {
    const next = attachedFiles.filter((_, idx) => idx !== index);
    attachedFiles = next;
    fileClientError = null;
    const input = document.getElementById("opinion-report-upload") as HTMLInputElement | null;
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

  function resetForm() {
    submittedRefCode = null;
    submittedAttachmentCount = 0;
    patientName = "";
    email = "";
    phone = "";
    whatsappNumber = "";
    indianState = "";
    intlCountry = "";
    notes = "";
    consentAccepted = false;
    attachedFiles = [];
    fileClientError = null;
    turnstileResetTrigger += 1;
    const input = document.getElementById("opinion-report-upload") as HTMLInputElement | null;
    if (input) input.value = "";
  }
</script>

<SeoHead meta={seoMeta} />

<section class="border-hairline border-b bg-white py-10 lg:py-12">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[{ label: "Home", href: "/" }, { label: "Free Medical Opinion" }]}
      currentPathname="/get-opinion"
    />

    <div class="max-w-3xl">
      <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
        ₹0 Facilitation Fee • Direct Hospital Billing
      </span>
      <h1 class="font-editorial text-oxford mt-2 text-3xl font-semibold sm:text-4xl lg:text-5xl">
        Request a Free Medical Opinion
      </h1>
      <p class="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
        Share the patient's symptoms and recent reports securely. Our medical coordinators will
        obtain clinical opinions and hospital options within 24–48 hours.
      </p>

      {#if data.prefill.contextLabel}
        <div
          class="border-terracotta-border bg-terracotta-tint text-oxford mt-5 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold"
        >
          <ShieldCheckIcon class="text-terracotta size-4" />
          <span>Pre-filled enquiry for: <strong>{data.prefill.contextLabel}</strong></span>
        </div>
      {/if}
    </div>
  </div>
</section>

<section class="bg-alabaster py-12 lg:py-16">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Left Column: Inquiry Form -->
      <div class="lg:col-span-7">
        <div class="border-terracotta rounded-2xl border-t-4 bg-white p-6 shadow-card sm:p-8">
          {#if submittedRefCode}
            <div class="space-y-5 py-8 text-center">
              <div
                class="border-terracotta-border bg-terracotta-tint text-terracotta mx-auto flex size-16 items-center justify-center rounded-2xl border"
              >
                <CheckCircle2Icon class="size-9" />
              </div>
              <div>
                <span class="text-terracotta text-xs font-bold tracking-wider uppercase">
                  Case Registered
                </span>
                <h2 class="font-editorial text-oxford mt-1.5 text-3xl font-bold">
                  Our Care Desk Is Reviewing Your Reports
                </h2>
              </div>

              <div
                class="border-hairline bg-slatemist inline-flex flex-col items-center gap-1 rounded-2xl border px-6 py-4"
              >
                <span class="text-ink-muted text-xs font-medium">Your Case Reference Code</span>
                <strong class="text-oxford font-mono text-xl">{submittedRefCode}</strong>
                {#if submittedAttachmentCount > 0}
                  <span class="text-cobalt text-xs">
                    {submittedAttachmentCount} medical
                    {submittedAttachmentCount === 1 ? "report" : "reports"} encrypted &amp; attached
                  </span>
                {/if}
              </div>

              <p class="text-ink-muted mx-auto max-w-md text-sm leading-relaxed">
                We have sent a confirmation email with your reference code. A dedicated coordinator
                will reach out shortly with specialist opinions and hospital options.
              </p>

              <div class="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onclick={resetForm}
                  class="border-hairline text-oxford hover:border-cobalt rounded-xl border px-5 py-2.5 text-sm font-semibold"
                >
                  Submit Another Case
                </button>
                <a
                  href={resolve("/")}
                  class="bg-oxford hover:bg-oxford-dark rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Back to Home
                </a>
              </div>
            </div>
          {:else}
            <div
              class="border-hairline bg-slatemist mb-6 grid grid-cols-2 rounded-xl border p-1"
              role="tablist"
              aria-label="Patient Origin"
            >
              <button
                type="button"
                role="tab"
                aria-selected={patientOrigin === "indian"}
                onclick={() => setPatientOrigin("indian")}
                class={`rounded-lg px-4 py-2.5 text-xs transition-all sm:text-sm ${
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
                class={`rounded-lg px-4 py-2.5 text-xs transition-all sm:text-sm ${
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
              class="space-y-4"
            >
              <input type="hidden" name="patientOrigin" value={patientOrigin} />
              <input type="hidden" name="utmSource" value={data.utm.source} />
              <input type="hidden" name="utmMedium" value={data.utm.medium} />
              <input type="hidden" name="utmCampaign" value={data.utm.campaign} />
              <input
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
                class="hidden"
                aria-hidden="true"
              />

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label for="op-name" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                    Patient Full Name <span class="text-terracotta">*</span>
                  </label>
                  <input
                    id="op-name"
                    name="patientName"
                    type="text"
                    required
                    bind:value={patientName}
                    placeholder="e.g., Subhashis Sen"
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>

                <div>
                  <label for="op-email" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                    Email Address <span class="text-terracotta">*</span>
                  </label>
                  <input
                    id="op-email"
                    name="email"
                    type="email"
                    required
                    bind:value={email}
                    placeholder="family@example.com"
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label for="op-phone" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                    Phone Number <span class="text-terracotta">*</span>
                  </label>
                  <div class="flex">
                    <select
                      name="countryCode"
                      aria-label="Country Dialing Code"
                      bind:value={countryCode}
                      class="border-hairline bg-slatemist text-oxford rounded-l-xl border border-r-0 px-2.5 py-2.5 text-xs font-semibold focus:outline-none"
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
                      id="op-phone"
                      name="phone"
                      type="tel"
                      required
                      bind:value={phone}
                      placeholder="98300 00000"
                      class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-r-xl border px-3 py-2.5 text-sm focus:ring-2 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    for="op-whatsapp"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    WhatsApp Number <span class="text-ink-muted font-normal">(if different)</span>
                  </label>
                  <input
                    id="op-whatsapp"
                    name="whatsappNumber"
                    type="tel"
                    bind:value={whatsappNumber}
                    placeholder="Same as phone if blank"
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                  />
                </div>
              </div>

              {#if patientOrigin === "indian"}
                <div>
                  <label for="op-state" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                    Patient State / City in India <span class="text-terracotta">*</span>
                  </label>
                  <select
                    id="op-state"
                    name="indianState"
                    required
                    bind:value={indianState}
                    class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                  >
                    <option value="">Select Indian State / Region</option>
                    {#each INDIAN_STATES as st (st)}
                      <option value={st}>{st}</option>
                    {/each}
                  </select>
                </div>
              {:else}
                <div class="space-y-3">
                  <div>
                    <label
                      for="op-country"
                      class="text-ink-charcoal mb-1 block text-xs font-semibold"
                    >
                      Patient Country <span class="text-terracotta">*</span>
                    </label>
                    <select
                      id="op-country"
                      name="intlCountry"
                      required
                      bind:value={intlCountry}
                      class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                    >
                      <option value="">Select Country</option>
                      {#each INTERNATIONAL_COUNTRIES as country (country)}
                        <option value={country}>{country}</option>
                      {/each}
                    </select>
                  </div>

                  <label
                    class="border-terracotta-border bg-terracotta-tint flex cursor-pointer items-start gap-2.5 rounded-xl border p-3"
                  >
                    <input
                      type="checkbox"
                      name="visaNeeded"
                      bind:checked={visaNeeded}
                      class="text-oxford focus:ring-cobalt mt-0.5 rounded"
                    />
                    <span class="text-oxford text-xs leading-snug">
                      <strong>I need a Medical Visa Invitation Letter</strong> — Coordinate with the hospital's
                      International Patient Desk for official documentation.
                    </span>
                  </label>
                </div>
              {/if}

              <div class="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                <div>
                  <label for="op-city" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                    Preferred City in India
                  </label>
                  <select
                    id="op-city"
                    name="preferredCityId"
                    bind:value={preferredCityId}
                    class="border-hairline focus:border-cobalt w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="">No City Preference</option>
                    {#each data.options.cities as city (city.id)}
                      <option value={city.id}>{city.name}</option>
                    {/each}
                  </select>
                </div>

                <div>
                  <label
                    for="op-specialty"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    Medical Specialty
                  </label>
                  <select
                    id="op-specialty"
                    name="preferredSpecialtyId"
                    bind:value={preferredSpecialtyId}
                    class="border-hairline focus:border-cobalt w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="">Any / Not Sure Yet</option>
                    {#each data.options.specialties as specialty (specialty.id)}
                      <option value={specialty.id}>{specialty.name}</option>
                    {/each}
                  </select>
                </div>

                <div>
                  <label
                    for="op-treatment"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    Treatment / Procedure
                  </label>
                  <select
                    id="op-treatment"
                    name="preferredTreatmentId"
                    bind:value={preferredTreatmentId}
                    class="border-hairline focus:border-cobalt w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="">Not Sure Yet</option>
                    {#each data.options.treatments as treatment (treatment.id)}
                      <option value={treatment.id}>{treatment.name}</option>
                    {/each}
                  </select>
                </div>

                <div>
                  <label
                    for="op-hospital"
                    class="text-ink-charcoal mb-1 block text-xs font-semibold"
                  >
                    Preferred Hospital
                  </label>
                  <select
                    id="op-hospital"
                    name="preferredHospitalId"
                    bind:value={preferredHospitalId}
                    class="border-hairline focus:border-cobalt w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="">Recommend Best Fit</option>
                    {#each data.options.hospitals as hospital (hospital.id)}
                      <option value={hospital.id}>{hospital.name} ({hospital.cityName})</option>
                    {/each}
                  </select>
                </div>
              </div>

              <div>
                <label for="op-doctor" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                  Preferred Specialist Doctor
                </label>
                <select
                  id="op-doctor"
                  name="preferredDoctorId"
                  bind:value={preferredDoctorId}
                  class="border-hairline focus:border-cobalt w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                >
                  <option value="">Recommend Senior Specialist</option>
                  {#each data.options.doctors as doctor (doctor.id)}
                    <option value={doctor.id}>
                      {doctor.name}{doctor.primaryHospitalName
                        ? ` — ${doctor.primaryHospitalName}`
                        : ""}
                    </option>
                  {/each}
                </select>
              </div>

              <div>
                <label for="op-notes" class="text-ink-charcoal mb-1 block text-xs font-semibold">
                  Diagnosis, Symptoms &amp; Questions <span class="text-terracotta">*</span>
                </label>
                <textarea
                  id="op-notes"
                  name="notes"
                  rows="4"
                  required
                  minlength={10}
                  bind:value={notes}
                  placeholder="Please share the patient's age, current diagnosis, symptoms, any recent surgeries/treatments, and target travel dates..."
                  class="border-hairline focus:border-cobalt focus:ring-cobalt/20 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:ring-2 focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label
                  for="opinion-report-upload"
                  class="bg-alabaster hover:border-cobalt hover:bg-slatemist flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center transition-colors"
                >
                  <PaperclipIcon class="text-cobalt size-5" />
                  <span class="text-oxford text-xs font-semibold sm:text-sm">
                    Attach Medical Reports, Prescriptions or Scans
                  </span>
                  <span class="text-ink-muted text-[11px]">
                    PDF, JPG, PNG, or WebP • Up to 5 files • Max 10 MB each
                  </span>
                  <input
                    id="opinion-report-upload"
                    name="reports"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onchange={handleFileChange}
                    class="hidden"
                  />
                </label>

                {#if fileClientError}
                  <p class="mt-2 text-xs text-rose-700">{fileClientError}</p>
                {/if}

                {#if attachedFiles.length > 0}
                  <ul class="mt-3 flex flex-wrap gap-2">
                    {#each attachedFiles as file, idx (`${file.name}-${idx}`)}
                      <li
                        class="border-hairline bg-slatemist text-oxford inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium"
                      >
                        <FileCheckIcon class="text-cobalt size-3.5" />
                        <span class="max-w-[180px] truncate">{file.name}</span>
                        <span class="text-ink-muted text-[11px]">{formatBytes(file.size)}</span>
                        <button
                          type="button"
                          onclick={() => removeAttachedFile(idx)}
                          aria-label={`Remove ${file.name}`}
                          class="text-ink-muted hover:text-terracotta"
                        >
                          <XIcon class="size-3.5" />
                        </button>
                      </li>
                    {/each}
                  </ul>
                {/if}
              </div>

              <label
                class="border-hairline bg-alabaster text-ink-charcoal flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed"
              >
                <input
                  type="checkbox"
                  name="consentAccepted"
                  required
                  bind:checked={consentAccepted}
                  class="border-hairline text-oxford focus:ring-cobalt mt-0.5 rounded"
                />
                <span>
                  I consent to Bondhu Care storing and sharing this inquiry and attached medical
                  reports strictly with shortlisted partner hospitals and specialists in accordance
                  with the
                  <a
                    href={resolve("/privacy-policy" as "/")}
                    class="text-cobalt font-semibold underline underline-offset-2"
                  >
                    Privacy Policy
                  </a>
                  and
                  <a
                    href={resolve("/terms" as "/")}
                    class="text-cobalt font-semibold underline underline-offset-2"
                  >
                    Terms of Use
                  </a>
                  (consent version {SITE_CONFIG.consentVersion}).
                </span>
              </label>

              <TurnstileWidget bind:token={turnstileToken} resetTrigger={turnstileResetTrigger} />

              {#if form?.error}
                <div
                  class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                >
                  {form.error}
                </div>
              {/if}

              <button
                type="submit"
                disabled={submitting}
                class="bg-oxford hover:bg-oxford-dark flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-60"
              >
                <span>
                  {submitting ? "Uploading Reports & Submitting..." : "Submit Free Opinion Request"}
                </span>
                <ArrowRightIcon class="size-4" />
              </button>
            </form>
          {/if}
        </div>
      </div>

      <!-- Right Column: Reassurance & Care Desk -->
      <aside class="space-y-6 lg:col-span-5">
        <div class="border-hairline rounded-2xl border bg-white p-6">
          <h2 class="font-editorial text-oxford text-2xl font-semibold">
            What Happens After You Submit
          </h2>
          <div class="mt-5 space-y-4">
            <div class="flex items-start gap-3.5">
              <div
                class="bg-terracotta-tint text-terracotta flex size-9 shrink-0 items-center justify-center rounded-xl"
              >
                <ClockIcon class="size-4" />
              </div>
              <div>
                <h3 class="text-oxford text-sm font-bold">24–48 Hour Specialist Review</h3>
                <p class="text-ink-muted mt-0.5 text-xs leading-relaxed">
                  Shortlisted specialists review your diagnosis and recommend the appropriate
                  medical or surgical plan.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-3.5">
              <div
                class="bg-slatemist text-oxford flex size-9 shrink-0 items-center justify-center rounded-xl"
              >
                <LandmarkIcon class="size-4" />
              </div>
              <div>
                <h3 class="text-oxford text-sm font-bold">100% Direct Hospital Billing</h3>
                <p class="text-ink-muted mt-0.5 text-xs leading-relaxed">
                  Bondhu Care charges ₹0 to patients. All hospital bills are settled directly at the
                  treating hospital counter.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-3.5">
              <div
                class="bg-slatemist text-oxford flex size-9 shrink-0 items-center justify-center rounded-xl"
              >
                <PlaneLandingIcon class="size-4" />
              </div>
              <div>
                <h3 class="text-oxford text-sm font-bold">Visa &amp; Logistics Support</h3>
                <p class="text-ink-muted mt-0.5 text-xs leading-relaxed">
                  International Visa Invitation Letters, airport pickup, FRRO guidance, and nearby
                  family guesthouse options.
                </p>
              </div>
            </div>

            <div class="flex items-start gap-3.5">
              <div
                class="bg-slatemist text-oxford flex size-9 shrink-0 items-center justify-center rounded-xl"
              >
                <LockIcon class="size-4" />
              </div>
              <div>
                <h3 class="text-oxford text-sm font-bold">Private Report Storage</h3>
                <p class="text-ink-muted mt-0.5 text-xs leading-relaxed">
                  Uploaded medical documents are stored in a private bucket accessible only to
                  authorized care coordinators.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-oxford rounded-2xl p-6 text-white">
          <h2 class="font-editorial text-2xl font-semibold">Need Urgent Assistance?</h2>
          <p class="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            Our 24/7 Care Desk is available directly on WhatsApp if your family prefers sharing
            reports there or needs help with emergency admission.
          </p>
          <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            class="text-oxford hover:bg-terracotta-tint mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold transition-colors"
          >
            <MessageCircleIcon class="text-terracotta size-4" />
            <span>Chat on WhatsApp Now</span>
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>
      </aside>
    </div>
  </div>
</section>
