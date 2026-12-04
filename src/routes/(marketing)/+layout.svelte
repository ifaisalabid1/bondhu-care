<script lang="ts">
  import "../../styles/public.css";
  import PublicShell from "#lib/components/public/PublicShell.svelte";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<PublicShell>
  {@render children()}
</PublicShell>
