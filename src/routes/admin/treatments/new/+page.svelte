<script lang="ts">
  import TreatmentForm from "#lib/components/admin/TreatmentForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Treatment | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Treatment</h1>
  <p class="text-sm text-muted-foreground">Create a medical procedure page.</p>
</div>

<TreatmentForm
  submitLabel="Create Treatment"
  specialties={data.specialties}
  formError={form ?? null}
/>
