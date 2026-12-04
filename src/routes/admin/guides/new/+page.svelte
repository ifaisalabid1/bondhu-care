<script lang="ts">
  import ArticleForm from "#lib/components/admin/ArticleForm.svelte";
  import type { PageProps } from "./$types";

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>New Guide | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">New Medical Guide</h1>
  <p class="text-sm text-muted-foreground">Create an educational patient article.</p>
</div>

<ArticleForm
  submitLabel="Create Guide"
  specialties={data.specialties}
  treatments={data.treatments}
  formError={form ?? null}
/>
