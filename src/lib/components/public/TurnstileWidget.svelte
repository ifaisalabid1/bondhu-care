<script lang="ts">
  import { onMount } from "svelte";
  import { PUBLIC_TURNSTILE_SITE_KEY } from "$app/env/public";

  interface Props {
    token?: string;
    resetTrigger?: number;
  }

  interface TurnstileApi {
    render: (
      container: HTMLElement,
      options: {
        sitekey: string;
        theme?: "light" | "dark" | "auto";
        callback?: (token: string) => void;
        "expired-callback"?: () => void;
        "error-callback"?: () => void;
      }
    ) => string;
    reset: (widgetId?: string) => void;
    remove: (widgetId?: string) => void;
  }

  let { token = $bindable(""), resetTrigger = 0 }: Props = $props();
  let container: HTMLDivElement | undefined = $state();
  let widgetId = $state<string | null>(null);

  function getTurnstile(): TurnstileApi | undefined {
    return (window as unknown as { turnstile?: TurnstileApi }).turnstile;
  }

  onMount(() => {
    const siteKey = PUBLIC_TURNSTILE_SITE_KEY;
    if (!siteKey || !container) return;

    let cancelled = false;

    const renderWidget = () => {
      const api = getTurnstile();
      if (cancelled || !api || !container || widgetId) return;
      widgetId = api.render(container, {
        sitekey: siteKey,
        theme: "light",
        callback: (value) => {
          token = value;
        },
        "expired-callback": () => {
          token = "";
        },
        "error-callback": () => {
          token = "";
        }
      });
    };

    if (getTurnstile()) {
      renderWidget();
    } else {
      let script = document.querySelector<HTMLScriptElement>(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
      );
      if (!script) {
        script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderWidget, { once: true });
    }

    return () => {
      cancelled = true;
      const api = getTurnstile();
      if (api && widgetId) {
        api.remove(widgetId);
      }
    };
  });

  $effect(() => {
    if (resetTrigger > 0 && widgetId) {
      token = "";
      getTurnstile()?.reset(widgetId);
    }
  });
</script>

{#if PUBLIC_TURNSTILE_SITE_KEY}
  <div bind:this={container} class="min-h-[65px]"></div>
{/if}
<input type="hidden" name="turnstileToken" value={token} />
