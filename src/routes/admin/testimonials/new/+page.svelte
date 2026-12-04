<script lang="ts">
  import TestimonialForm from "#lib/components/admin/TestimonialForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Testimonial | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Add Patient Testimonial</h1>
  <p class="text-sm text-muted-foreground">Publish a verified patient quote or story.</p>
</div>

<TestimonialForm
  submitLabel="Create Testimonial"
  hospitals={data.hospitals}
  doctors={data.doctors}
  treatments={data.treatments}
  formError={form ?? null}
/>
