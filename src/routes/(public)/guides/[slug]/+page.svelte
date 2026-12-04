<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import CalendarIcon from "@lucide/svelte/icons/calendar";
  import ClockIcon from "@lucide/svelte/icons/clock";
  import MessageCircleIcon from "@lucide/svelte/icons/message-circle";
  import { PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";
  import { resolve } from "$app/paths";
  import Breadcrumbs from "#lib/components/public/Breadcrumbs.svelte";
  import RichContent from "#lib/components/public/RichContent.svelte";
  import JsonLd from "#lib/components/seo/JsonLd.svelte";
  import SeoHead from "#lib/components/seo/SeoHead.svelte";
  import { mediaUrl } from "#lib/media.js";
  import { buildMedicalArticleJsonLd } from "#lib/seo/jsonld.js";
  import { buildSeoMeta } from "#lib/seo/meta.js";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  const pathname = $derived(`/guides/${data.article.slug}`);
  const coverSrc = $derived(
    mediaUrl(data.article.coverImageKey, { width: 1200, height: 675, fit: "cover" })
  );

  const seoMeta = $derived(
    buildSeoMeta({
      title: data.article.seoTitle || data.article.title,
      description: data.article.seoDescription || data.article.excerpt,
      pathname,
      imageKey: data.article.coverImageKey,
      type: "article",
      publishedTime: data.article.publishedAt,
      modifiedTime: data.article.updatedAt
    })
  );

  const jsonLd = $derived(
    buildMedicalArticleJsonLd({
      title: data.article.title,
      slug: data.article.slug,
      description: seoMeta.description,
      publishedAt: data.article.publishedAt,
      updatedAt: data.article.updatedAt,
      authorName: data.authorName,
      imageUrl: coverSrc
    })
  );

  const publishedDateFormatted = $derived(
    data.article.publishedAt
      ? new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        }).format(new Date(data.article.publishedAt))
      : null
  );

  const whatsappHref = $derived(
    `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hello Bondhu Care, I just read "${data.article.title}" and would like guidance.`
    )}`
  );
</script>

<SeoHead meta={seoMeta} />
<JsonLd schema={jsonLd} />

<article class="bg-alabaster py-10 lg:py-16">
  <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
    <Breadcrumbs
      items={[
        { label: "Home", href: "/" },
        { label: "Guides", href: "/guides" },
        { label: data.article.title }
      ]}
      currentPathname={pathname}
    />

    <header class="space-y-4">
      <div class="flex flex-wrap items-center gap-3 text-xs">
        {#if data.specialtyName && data.specialtySlug}
          <a
            href={resolve(`/specialties/${data.specialtySlug}` as "/")}
            class="border-terracotta-border bg-terracotta-tint text-terracotta rounded-full border px-3 py-1 font-semibold hover:bg-white"
          >
            {data.specialtyName}
          </a>
        {/if}

        <span class="text-ink-muted inline-flex items-center gap-1">
          <ClockIcon class="text-terracotta size-3.5" />
          {data.article.readingTimeMinutes} min read
        </span>

        {#if publishedDateFormatted}
          <span class="text-ink-muted inline-flex items-center gap-1">
            <CalendarIcon class="text-terracotta size-3.5" />
            {publishedDateFormatted}
          </span>
        {/if}
      </div>

      <h1
        class="font-editorial text-oxford text-3xl leading-tight font-semibold sm:text-4xl lg:text-5xl"
      >
        {data.article.title}
      </h1>

      {#if data.article.excerpt}
        <p class="text-ink-charcoal text-base leading-relaxed sm:text-lg">
          {data.article.excerpt}
        </p>
      {/if}
    </header>

    {#if coverSrc}
      <div
        class="border-hairline bg-slatemist my-8 aspect-16/9 overflow-hidden rounded-2xl border shadow-card"
      >
        <img src={coverSrc} alt={data.article.title} class="h-full w-full object-cover" />
      </div>
    {/if}

    <div class="border-hairline rounded-2xl border bg-white p-6 sm:p-10">
      <RichContent html={data.article.contentHtml} />

      {#if data.treatmentName && data.treatmentSlug}
        <div class="border-hairline text-ink-charcoal mt-8 border-t pt-6 text-sm">
          Related procedure:
          <a
            href={resolve(`/treatments/${data.treatmentSlug}` as "/")}
            class="text-cobalt hover:text-oxford font-semibold"
          >
            {data.treatmentName} ->
          </a>
        </div>
      {/if}
    </div>

    <div class="bg-oxford mt-10 rounded-2xl p-6 text-white sm:p-8">
      <h2 class="font-editorial text-2xl font-semibold sm:text-3xl">
        Need Help Planning Treatment in India?
      </h2>
      <p class="mt-2 max-w-2xl text-sm text-slate-300">
        Speak directly with a Bondhu Care coordinator for a free specialist review, hospital
        shortlist, and visa invitation guidance.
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
</article>
