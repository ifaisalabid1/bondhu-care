<script lang="ts">
  import DoctorForm from "#lib/components/admin/DoctorForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Doctor | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Specialist Doctor</h1>
  <p class="text-sm text-muted-foreground">
    Create a doctor profile with hospital & specialty links.
  </p>
</div>

<DoctorForm
  submitLabel="Create Doctor"
  hospitals={data.hospitals}
  specialties={data.specialties}
  treatments={data.treatments}
  formError={form ?? null}
/>
