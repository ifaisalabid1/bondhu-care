<script lang="ts">
  import HeartPulseIcon from "@lucide/svelte/icons/heart-pulse";
  import MenuIcon from "@lucide/svelte/icons/menu";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import SearchIcon from "@lucide/svelte/icons/search";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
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

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello Bondhu Care team, I would like a free medical opinion for treatment in India."
    )}`
  );

  function isActive(href: string): boolean {
    const pathname = page.url.pathname;
    return pathname === href || pathname.startsWith(`${href}/`);
  }
</script>

<JsonLd schema={buildOrganizationJsonLd()} />

<div class="flex min-h-screen flex-col bg-white text-slate-900">
  <div class="border-b border-slate-200 bg-teal-950 text-xs text-teal-50">
    <div
      class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6"
    >
      <p class="flex items-center gap-1.5 font-medium">
        <ShieldCheckIcon class="size-3.5 shrink-0 text-teal-300" />
        NABH & JCI accredited hospital network • Direct hospital billing — zero facilitation fee
      </p>
      <div class="hidden items-center gap-4 sm:flex">
        <a href={resolve("/how-it-works" as "/")} class="hover:text-white">How It Works</a>
        <a href={resolve("/international-patients" as "/")} class="hover:text-white">
          International Patients
        </a>
        <a href={resolve("/medical-visa" as "/")} class="hover:text-white">Medical Visa</a>
      </div>
    </div>
  </div>

  <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
      <a
        href={resolve("/")}
        class="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-900"
      >
        <span
          class="flex size-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs"
        >
          <HeartPulseIcon class="size-5" />
        </span>
        <span>{SITE_CONFIG.name}</span>
      </a>

      <nav aria-label="Primary" class="hidden items-center gap-6 lg:flex">
        {#each SITE_CONFIG.navLinks as link (link.href)}
          <a
            href={resolve(link.href as "/")}
            class={`text-sm font-medium transition ${
              isActive(link.href) ? "text-teal-700" : "text-slate-600 hover:text-slate-900"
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
          class="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-teal-300 hover:text-teal-700"
        >
          <SearchIcon class="size-4" />
        </a>

        <a
          href={resolve("/get-opinion" as "/")}
          class="hidden rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 sm:inline-flex"
        >
          Free Medical Opinion
        </a>

        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
          class="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
        >
          {#if mobileMenuOpen}
            <XIcon class="size-5" />
          {:else}
            <MenuIcon class="size-5" />
          {/if}
        </button>
      </div>
    </div>

    {#if mobileMenuOpen}
      <div class="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
        <div class="flex flex-col gap-3">
          {#each SITE_CONFIG.navLinks as link (link.href)}
            <a
              href={resolve(link.href as "/")}
              onclick={() => (mobileMenuOpen = false)}
              class="rounded-md px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {link.label}
            </a>
          {/each}
          {#each SITE_CONFIG.marketingLinks as link (link.href)}
            <a
              href={resolve(link.href as "/")}
              onclick={() => (mobileMenuOpen = false)}
              class="rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {link.label}
            </a>
          {/each}
          <a
            href={resolve("/get-opinion" as "/")}
            onclick={() => (mobileMenuOpen = false)}
            class="mt-2 inline-flex justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Free Medical Opinion
          </a>
        </div>
      </div>
    {/if}
  </header>

  <main class="flex-1">{@render children()}</main>

  <footer class="border-t border-slate-200 bg-slate-50 text-slate-600">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div class="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-2 text-base font-semibold text-slate-900">
            <HeartPulseIcon class="size-5 text-teal-700" />
            <span>{SITE_CONFIG.name}</span>
          </div>
          <p class="text-sm leading-relaxed text-slate-600">
            Connecting Indian and international patients directly with NABH and JCI accredited
            hospitals across India. Patients pay hospitals directly with complete transparency.
          </p>
        </div>

        <div>
          <h2 class="text-xs font-semibold tracking-wider text-slate-900 uppercase">
            Medical Directory
          </h2>
          <ul class="mt-3 flex flex-col gap-2 text-sm">
            {#each SITE_CONFIG.navLinks as link (link.href)}
              <li>
                <a href={resolve(link.href as "/")} class="hover:text-teal-700">{link.label}</a>
              </li>
            {/each}
          </ul>
        </div>

        <div>
          <h2 class="text-xs font-semibold tracking-wider text-slate-900 uppercase">
            Patient Support
          </h2>
          <ul class="mt-3 flex flex-col gap-2 text-sm">
            {#each SITE_CONFIG.marketingLinks as link (link.href)}
              <li>
                <a href={resolve(link.href as "/")} class="hover:text-teal-700">{link.label}</a>
              </li>
            {/each}
            <li>
              <a href={resolve("/contact" as "/")} class="hover:text-teal-700">Contact Us</a>
            </li>
          </ul>
        </div>

        <div class="flex flex-col gap-3">
          <h2 class="text-xs font-semibold tracking-wider text-slate-900 uppercase">Get Started</h2>
          <p class="text-sm">
            Share medical reports securely for a doctor-reviewed treatment plan within 24–48 hours.
          </p>
          <div class="flex flex-wrap gap-2">
            <a
              href={resolve("/get-opinion" as "/")}
              class="inline-flex rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Free Opinion
            </a>
            <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700"
            >
              <MessageCircleIcon class="size-3.5 text-emerald-600" />
              WhatsApp
            </a>
            <!-- eslint-enable svelte/no-navigation-without-resolve -->
          </div>
        </div>
      </div>

      <div
        class="mt-10 flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center"
      >
        <p>
          © {new Date().getFullYear()}
          {SITE_CONFIG.name}. Medical facilitation only — clinical decisions rest exclusively with
          treating physicians and hospitals.
        </p>
        <div class="flex gap-4">
          {#each SITE_CONFIG.legalLinks as link (link.href)}
            <a href={resolve(link.href as "/")} class="hover:text-slate-900">{link.label}</a>
          {/each}
        </div>
      </div>
    </div>
  </footer>

  <!-- eslint-disable svelte/no-navigation-without-resolve -- external WhatsApp URL -->
  <a
    href={whatsappHref}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    class="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700"
  >
    <MessageCircleIcon class="size-5" />
    <span class="hidden sm:inline">WhatsApp Us</span>
  </a>
  <!-- eslint-enable svelte/no-navigation-without-resolve -->
</div>
