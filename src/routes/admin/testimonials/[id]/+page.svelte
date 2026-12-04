<script lang="ts">
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { deserialize } from "$app/forms";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "#lib/components/admin/ConfirmDialog.svelte";
  import TestimonialForm from "#lib/components/admin/TestimonialForm.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data, form }: PageProps = $props();

  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  $effect(() => {
    if (form && "saved" in form && form.saved) {
      toast.success("Testimonial updated");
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
      toast.success("Testimonial deleted");
      await goto(resolve("/admin/testimonials" as "/"), { invalidateAll: true });
    } catch {
      toast.error("Unable to delete testimonial.");
    } finally {
      deleting = false;
      deleteOpen = false;
    }
  }
</script>

<svelte:head>
  <title>Edit Testimonial | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">
      Edit Testimonial: {data.testimonial.patientName}
    </h1>
    <p class="text-sm text-muted-foreground">{data.testimonial.patientCountry}</p>
  </div>
  {#if isAdmin}
    <Button type="button" variant="destructive" onclick={() => (deleteOpen = true)}>
      <Trash2Icon data-icon="inline-start" />
      Delete Testimonial
    </Button>
  {/if}
</div>

<TestimonialForm
  action="?/save"
  submitLabel="Save Changes"
  hospitals={data.hospitals}
  doctors={data.doctors}
  treatments={data.treatments}
  initial={data.testimonial}
  formError={form && typeof form.message === "string" ? form : null}
/>

<ConfirmDialog
  bind:open={deleteOpen}
  title="Delete Testimonial"
  description={`Are you sure you want to delete "${data.testimonial.patientName}"'s testimonial?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
