<script lang="ts">
  import SpecialtyForm from "#lib/components/admin/SpecialtyForm.svelte";
  import type { PageProps } from "./$types";

  let { form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Specialty | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Medical Specialty</h1>
  <p class="text-sm text-muted-foreground">Create a clinical specialty category.</p>
</div>

<SpecialtyForm submitLabel="Create Specialty" formError={form ?? null} />
