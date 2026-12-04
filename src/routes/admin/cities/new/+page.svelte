<script lang="ts">
  import CityForm from "#lib/components/admin/CityForm.svelte";
  import type { PageProps } from "./$types";

  let { form }: PageProps = $props();
</script>

<svelte:head>
  <title>New City | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Medical City</h1>
  <p class="text-sm text-muted-foreground">Create a new city hub for hospital listings.</p>
</div>

<CityForm submitLabel="Create City" formError={form ?? null} />
