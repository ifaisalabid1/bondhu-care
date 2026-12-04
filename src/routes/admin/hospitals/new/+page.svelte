<script lang="ts">
  import HospitalForm from "#lib/components/admin/HospitalForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Hospital | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Partner Hospital</h1>
  <p class="text-sm text-muted-foreground">Create a hospital profile with clinical mappings.</p>
</div>

<HospitalForm
  submitLabel="Create Hospital"
  cities={data.cities}
  specialties={data.specialties}
  treatments={data.treatments}
  formError={form ?? null}
/>
