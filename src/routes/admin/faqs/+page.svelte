<script lang="ts">
  import HelpCircleIcon from "@lucide/svelte/icons/help-circle";
  import PencilIcon from "@lucide/svelte/icons/pencil";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { deserialize } from "$app/forms";
  import { invalidateAll } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "#lib/components/admin/ConfirmDialog.svelte";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Empty from "#lib/components/ui/empty/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import * as Table from "#lib/components/ui/table/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data }: PageProps = $props();

  let search = $state("");
  let deleteTarget = $state<{ id: string; question: string } | null>(null);
  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  const filtered = $derived(
    data.faqs.filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.entityType.toLowerCase().includes(q) ||
        (item.targetName?.toLowerCase().includes(q) ?? false)
      );
    })
  );

  function promptDelete(id: string, question: string) {
    deleteTarget = { id, question };
    deleteOpen = true;
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    deleting = true;
    try {
      const body = new FormData();
      body.set("id", deleteTarget.id);
      const response = await fetch("?/delete", { method: "POST", body });
      const result = deserialize(await response.text());
      if (result.type === "failure") {
        toast.error(
          typeof result.data?.message === "string" ? result.data.message : "Delete failed."
        );
        return;
      }
      toast.success("FAQ deleted");
      deleteOpen = false;
      deleteTarget = null;
      await invalidateAll();
    } catch {
      toast.error("Unable to delete FAQ.");
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head>
  <title>FAQs | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Frequently Asked Questions</h1>
    <p class="text-sm text-muted-foreground">Manage global and entity-specific patient FAQs.</p>
  </div>
  <Button href={resolve("/admin/faqs/new" as "/")}>
    <PlusIcon data-icon="inline-start" />
    Add FAQ
  </Button>
</div>

<Card.Root>
  <Card.Header class="flex flex-row flex-wrap items-center justify-between gap-4">
    <Input bind:value={search} placeholder="Search question or scope..." class="max-w-xs" />
    <span class="text-xs text-muted-foreground">{filtered.length} FAQ(s)</span>
  </Card.Header>
  <Card.Content>
    {#if filtered.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <HelpCircleIcon />
          </Empty.Media>
          <Empty.Title>No FAQs found</Empty.Title>
          <Empty.Description>
            {search ? "Try another search query." : "Add your first FAQ entry."}
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Question</Table.Head>
            <Table.Head>Scope</Table.Head>
            <Table.Head>Order</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head class="text-right">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each filtered as faq (faq.id)}
            <Table.Row>
              <Table.Cell class="max-w-md font-medium">{faq.question}</Table.Cell>
              <Table.Cell>
                <Badge variant="outline" class="capitalize">{faq.entityType}</Badge>
                {#if faq.targetName}
                  <span class="ml-1 text-xs text-muted-foreground">{faq.targetName}</span>
                {/if}
              </Table.Cell>
              <Table.Cell>{faq.displayOrder}</Table.Cell>
              <Table.Cell>
                <Badge variant={faq.isPublished ? "default" : "secondary"}>
                  {faq.isPublished ? "Published" : "Draft"}
                </Badge>
              </Table.Cell>
              <Table.Cell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button href={resolve(`/admin/faqs/${faq.id}` as "/")} variant="ghost" size="sm">
                    <PencilIcon data-icon="inline-start" />
                    Edit
                  </Button>
                  {#if isAdmin}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onclick={() => promptDelete(faq.id, faq.question)}
                    >
                      <Trash2Icon />
                    </Button>
                  {/if}
                </div>
              </Table.Cell>
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>
    {/if}
  </Card.Content>
</Card.Root>

<ConfirmDialog
  bind:open={deleteOpen}
  title="Delete FAQ"
  description={`Are you sure you want to delete "${deleteTarget?.question ?? ""}"?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
