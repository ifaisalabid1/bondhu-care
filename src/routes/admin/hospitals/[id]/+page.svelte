<script lang="ts">
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { deserialize } from "$app/forms";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "#lib/components/admin/ConfirmDialog.svelte";
  import HospitalForm from "#lib/components/admin/HospitalForm.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data, form }: PageProps = $props();

  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  $effect(() => {
    if (form && "saved" in form && form.saved) {
      toast.success("Hospital updated");
    }
  });

  async function confirmDelete() {
    deleting = true;
    try {
      const response = await fetch("?/delete", { method: "POST", body: new FormData() });
      const result = deserialize(await response.text());
      if (result.type === "failure") {
        toast.error(
          typeof result.data?.message === "string" ? result.data.message : "Delete failed."
        );
        return;
      }
      toast.success("Hospital deleted");
      await goto(resolve("/admin/hospitals" as "/"), { invalidateAll: true });
    } catch {
      toast.error("Unable to delete hospital.");
    } finally {
      deleting = false;
      deleteOpen = false;
    }
  }
</script>

<svelte:head>
  <title>Edit {data.hospital.name} | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Edit Hospital: {data.hospital.name}</h1>
    <p class="text-sm text-muted-foreground">Slug changes automatically create a 301 redirect.</p>
  </div>
  {#if isAdmin}
    <Button type="button" variant="destructive" onclick={() => (deleteOpen = true)}>
      <Trash2Icon data-icon="inline-start" />
      Delete Hospital
    </Button>
  {/if}
</div>

<HospitalForm
  action="?/save"
  submitLabel="Save Changes"
  cities={data.cities}
  specialties={data.specialties}
  treatments={data.treatments}
  initial={data.hospital}
  formError={form && typeof form.message === "string" ? form : null}
/>

<ConfirmDialog
  bind:open={deleteOpen}
  title="Delete Hospital"
  description={`Are you sure you want to delete "${data.hospital.name}"?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
