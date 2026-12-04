<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import MailIcon from "@lucide/svelte/icons/mail";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import MenuIcon from "@lucide/svelte/icons/menu";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import PhoneIcon from "@lucide/svelte/icons/phone";
  import PhoneCallIcon from "@lucide/svelte/icons/phone-call";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import SearchIcon from "@lucide/svelte/icons/search";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import XIcon from "@lucide/svelte/icons/x";
  import type { Snippet } from "svelte";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { SITE_CONFIG } from "#lib/config/site.js";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import { buildOrganizationJsonLd } from "#lib/seo/jsonld.js";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();
  let mobileMenuOpen = $state(false);

  const formattedCarePhone = $derived(`+${PUBLIC_WHATSAPP_NUMBER}`);
  const telHref = $derived(`tel:+${PUBLIC_WHATSAPP_NUMBER}`);
  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello Bondhu Care team, I would like assistance with medical treatment in India."
    )}`
  );
  const opinionHref = $derived(
    page.url.pathname === "/" ? `${resolve("/")}#enquiry-section` : resolve("/get-opinion" as "/")
  );

  function isActive(href: string): boolean {
    const pathname = page.url.pathname;
    return pathname === href || pathname.startsWith(`${href}/`);
  }
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<JsonLd schema={buildOrganizationJsonLd()} />

<div
  class="bg-alabaster text-ink selection:bg-terracotta-tint selection:text-oxford flex min-h-screen flex-col"
>
  <!-- Top Utility Bar -->
  <div class="bg-oxford-dark border-b border-white/10 py-2.5 text-xs text-slate-300">
    <div
      class="mx-auto flex max-w-350 flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8"
    >
      <!-- eslint-disable svelte/no-navigation-without-resolve -- tel/mailto utility links -->
      <div class="flex items-center gap-4 sm:gap-6">
        <a
          href={telHref}
          class="inline-flex items-center gap-1.5 transition-colors hover:text-white"
        >
          <PhoneCallIcon class="text-terracotta size-3.5" />
          <span>
            24/7 Care Desk: <strong class="font-semibold text-white">{formattedCarePhone}</strong>
          </span>
        </a>
        <a
          href="mailto:care@bondhucare.in"
          class="hidden items-center gap-1.5 transition-colors hover:text-white sm:inline-flex"
        >
          <MailIcon class="text-terracotta size-3.5" />
          <span>care@bondhucare.in</span>
        </a>
      </div>
      <!-- eslint-enable svelte/no-navigation-without-resolve -->

      <div class="flex items-center gap-2 font-medium text-slate-200">
        <ShieldCheckIcon class="text-terracotta size-3.5 shrink-0" />
        <span>100% Direct Hospital Billing • ₹0 Facilitation Fee</span>
      </div>
    </div>
  </div>

  <!-- Sticky Glassmorphic Header -->
  <header
    class="border-hairline sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-all"
  >
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div class="flex h-16 items-center justify-between gap-4 sm:h-20">
        <a href={resolve("/")} class="group flex items-center gap-3 focus:outline-none">
          <div
            class="bg-oxford group-hover:bg-oxford-mid flex size-10 items-center justify-center rounded-xl shadow-sm transition-colors"
          >
            <svg class="size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 21s-7-4.4-9-9.4C1.6 7.6 4.6 4 8.2 4c2 0 3.2 1 3.8 2.1C12.6 5 13.8 4 15.8 4c3.6 0 6.6 3.6 5.2 7.6-2 5-9 9.4-9 9.4z"
                fill="#B85D3B"
                fill-opacity="0.28"
                stroke="#EED6C9"
                stroke-width="1.6"
                stroke-linejoin="round"
              />
              <path
                d="M12 8.2v6.6M8.7 11.5h6.6"
                stroke="#FFFFFF"
                stroke-width="2.2"
                stroke-linecap="round"
              />
            </svg>
          </div>
          <div class="flex flex-col">
            <span
              class="font-editorial text-oxford text-xl leading-none font-bold tracking-tight sm:text-2xl"
            >
              {SITE_CONFIG.name}
            </span>
            <span class="text-ink-muted mt-0.5 text-[11px] font-medium">
              Trusted Medical Care Partner in India
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary"
          class="text-ink-charcoal hidden items-center gap-7 text-sm font-medium lg:flex"
        >
          {#each SITE_CONFIG.navLinks as link (link.href)}
            <a
              href={resolve(link.href as "/")}
              class={`transition-colors ${
                isActive(link.href) ? "text-cobalt font-semibold" : "hover:text-cobalt"
              }`}
            >
              {link.label}
            </a>
          {/each}
        </nav>

        <div class="flex items-center gap-2.5">
          <a
            href={resolve("/search" as "/")}
            aria-label="Search hospitals, doctors, treatments"
            class="border-hairline text-oxford hover:border-cobalt hover:bg-slatemist inline-flex size-10 items-center justify-center rounded-xl border transition-colors"
          >
            <SearchIcon class="size-4" />
          </a>

          <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp & dynamic anchor -->
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            class="border-hairline text-oxford hover:border-cobalt hover:bg-slatemist hidden items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all md:inline-flex"
          >
            <MessageCircleIcon class="text-terracotta size-4" />
            <span>WhatsApp</span>
          </a>

          <a
            href={opinionHref}
            class="bg-oxford hover:bg-oxford-dark hidden items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all sm:inline-flex"
          >
            <span>Free Opinion</span>
            <ArrowRightIcon class="size-4" />
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
            class="border-hairline text-oxford hover:bg-slatemist inline-flex size-10 items-center justify-center rounded-xl border transition-colors lg:hidden"
          >
            {#if mobileMenuOpen}
              <XIcon class="size-5" />
            {:else}
              <MenuIcon class="size-5" />
            {/if}
          </button>
        </div>
      </div>
    </div>

    {#if mobileMenuOpen}
      <div class="border-hairline border-t bg-white px-4 py-5 shadow-lg lg:hidden">
        <div class="flex flex-col gap-1">
          {#each SITE_CONFIG.navLinks as link (link.href)}
            <a
              href={resolve(link.href as "/")}
              onclick={() => (mobileMenuOpen = false)}
              class="text-ink hover:bg-slatemist hover:text-oxford rounded-lg px-3 py-2.5 text-sm font-medium"
            >
              {link.label}
            </a>
          {/each}
          <div class="border-hairline my-2 border-t"></div>
          {#each SITE_CONFIG.marketingLinks as link (link.href)}
            <a
              href={resolve(link.href as "/")}
              onclick={() => (mobileMenuOpen = false)}
              class="text-ink-charcoal hover:bg-slatemist hover:text-oxford rounded-lg px-3 py-2 text-sm font-medium"
            >
              {link.label}
            </a>
          {/each}
          <div class="border-hairline mt-4 flex flex-col gap-2.5 border-t pt-4">
            <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp & dynamic anchor -->
            <a
              href={opinionHref}
              onclick={() => (mobileMenuOpen = false)}
              class="bg-oxford hover:bg-oxford-dark w-full rounded-xl px-4 py-3 text-center text-sm font-semibold text-white transition-colors"
            >
              Get Free Treatment Plan
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onclick={() => (mobileMenuOpen = false)}
              class="border-hairline text-oxford hover:bg-slatemist flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors"
            >
              <MessageCircleIcon class="text-terracotta size-4" />
              <span>WhatsApp Care Desk</span>
            </a>
            <!-- eslint-enable svelte/no-navigation-without-resolve -->
          </div>
        </div>
      </div>
    {/if}
  </header>

  <main class="flex-1">{@render children()}</main>

  <!-- Sober Multi-Column Footer -->
  <footer class="bg-oxford-dark border-t border-white/10 pt-16 pb-24 text-slate-300 lg:pb-12">
    <div class="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
      <div
        class="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <div class="mb-4 flex items-center gap-2.5">
            <div
              class="bg-oxford-mid flex size-9 items-center justify-center rounded-lg border border-white/15"
            >
              <PlusIcon class="text-terracotta size-5" />
            </div>
            <span class="font-editorial text-xl font-bold text-white">{SITE_CONFIG.name}</span>
          </div>
          <p class="text-xs leading-relaxed text-slate-400 sm:text-sm">
            India's dedicated medical facilitation companion helping domestic and international
            families access JCI &amp; NABH accredited hospitals with dignity, clarity, and direct
            hospital billing.
          </p>
        </div>

        <div>
          <h2 class="mb-4 text-sm font-semibold text-white">Explore Directory</h2>
          <ul class="space-y-2.5 text-xs text-slate-400 sm:text-sm">
            {#each SITE_CONFIG.navLinks as link (link.href)}
              <li>
                <a href={resolve(link.href as "/")} class="transition-colors hover:text-white">
                  {link.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>

        <div>
          <h2 class="mb-4 text-sm font-semibold text-white">Patient Support</h2>
          <ul class="space-y-2.5 text-xs text-slate-400 sm:text-sm">
            {#each SITE_CONFIG.marketingLinks as link (link.href)}
              <li>
                <a href={resolve(link.href as "/")} class="transition-colors hover:text-white">
                  {link.label}
                </a>
              </li>
            {/each}
            <li>
              <a href={resolve("/get-opinion" as "/")} class="transition-colors hover:text-white">
                Free Medical Opinion
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="mb-4 text-sm font-semibold text-white">24/7 Care Desk</h2>
          <ul class="space-y-3 text-xs text-slate-400 sm:text-sm">
            <li class="flex items-start gap-2.5">
              <PhoneIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>{formattedCarePhone} (Call / WhatsApp)</span>
            </li>
            <li class="flex items-start gap-2.5">
              <MailIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>care@bondhucare.in</span>
            </li>
            <li class="flex items-start gap-2.5">
              <MapPinIcon class="text-terracotta mt-0.5 size-4 shrink-0" />
              <span>
                HQ: Kolkata, India • Care Desks in Delhi NCR, Mumbai, Chennai, Bengaluru &amp;
                Hyderabad
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class="space-y-4 pt-8">
        <p class="text-[11px] leading-relaxed text-slate-400 sm:text-xs">
          <strong class="text-slate-200">Medical Disclaimer:</strong> Bondhu Care is a healthcare facilitation
          and patient coordination service, not a medical provider or hospital. We do not offer medical
          diagnoses or process treatment payments. All clinical opinions, treatments, and financial settlements
          occur directly between the patient and the treating hospital.
        </p>
        <div
          class="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row"
        >
          <span>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</span>
          <div class="flex flex-wrap items-center gap-4">
            {#each SITE_CONFIG.legalLinks as link (link.href)}
              <a href={resolve(link.href as "/")} class="transition-colors hover:text-white">
                {link.label}
              </a>
            {/each}
          </div>
        </div>
      </div>
    </div>
  </footer>

  <!-- Floating Quick-Action Bar (Desktop Bottom-Right) -->
  <div class="fixed right-6 bottom-6 z-40 hidden items-center gap-2.5 md:flex">
    <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp & dynamic anchor -->
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      class="border-hairline text-oxford hover:border-cobalt flex items-center gap-2 rounded-full border bg-white px-4 py-3 text-xs font-semibold shadow-card transition-all"
    >
      <MessageCircleIcon class="text-terracotta size-4" />
      <span>WhatsApp</span>
    </a>
    <a
      href={opinionHref}
      class="bg-oxford hover:bg-oxford-dark flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-white shadow-card transition-all"
    >
      <StethoscopeIcon class="text-terracotta-border size-4" />
      <span>Free Opinion</span>
    </a>
    <!-- eslint-enable svelte/no-navigation-without-resolve -->
  </div>

  <!-- Mobile Sticky Bottom Bar -->
  <div
    class="border-hairline fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md md:hidden"
  >
    <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp & dynamic anchor -->
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      class="border-hairline text-oxford flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold"
    >
      <MessageCircleIcon class="text-terracotta size-4" />
      <span>WhatsApp Desk</span>
    </a>
    <a
      href={opinionHref}
      class="bg-oxford flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-white"
    >
      <FileTextIcon class="size-4" />
      <span>Free Opinion</span>
    </a>
    <!-- eslint-enable svelte/no-navigation-without-resolve -->
  </div>
</div>
