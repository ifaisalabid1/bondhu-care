<script lang="ts">
  import FaqForm from "#lib/components/admin/FaqForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New FAQ | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add FAQ</h1>
  <p class="text-sm text-muted-foreground">Create a global or entity-specific patient FAQ.</p>
</div>

<FaqForm submitLabel="Create FAQ" targets={data.targets} formError={form ?? null} />
