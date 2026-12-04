<script lang="ts">
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { deserialize } from "$app/forms";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "#lib/components/admin/ConfirmDialog.svelte";
  import FaqForm from "#lib/components/admin/FaqForm.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data, form }: PageProps = $props();

  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  $effect(() => {
    if (form && "saved" in form && form.saved) {
      toast.success("FAQ updated");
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
      toast.success("FAQ deleted");
      await goto(resolve("/admin/faqs" as "/"), { invalidateAll: true });
    } catch {
      toast.error("Unable to delete FAQ.");
    } finally {
      deleting = false;
      deleteOpen = false;
    }
  }
</script>

<svelte:head>
  <title>Edit FAQ | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Edit FAQ</h1>
    <p class="text-sm text-muted-foreground">{data.faq.question}</p>
  </div>
  {#if isAdmin}
    <Button type="button" variant="destructive" onclick={() => (deleteOpen = true)}>
      <Trash2Icon data-icon="inline-start" />
      Delete FAQ
    </Button>
  {/if}
</div>

<FaqForm
  action="?/save"
  submitLabel="Save Changes"
  targets={data.targets}
  initial={data.faq}
  formError={form && typeof form.message === "string" ? form : null}
/>

<ConfirmDialog
  bind:open={deleteOpen}
  title="Delete FAQ"
  description={`Are you sure you want to delete "${data.faq.question}"?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
