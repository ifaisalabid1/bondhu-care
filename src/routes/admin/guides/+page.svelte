<script lang="ts">
  import BookOpenTextIcon from "@lucide/svelte/icons/book-open-text";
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
  let deleteTarget = $state<{ id: string; title: string } | null>(null);
  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  const filtered = $derived(
    data.articles.filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.specialtyName?.toLowerCase().includes(q) ?? false)
      );
    })
  );

  function promptDelete(id: string, title: string) {
    deleteTarget = { id, title };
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
      toast.success(`Deleted "${deleteTarget.title}"`);
      deleteOpen = false;
      deleteTarget = null;
      await invalidateAll();
    } catch {
      toast.error("Unable to delete guide.");
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head>
  <title>Medical Guides | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Medical Guides</h1>
    <p class="text-sm text-muted-foreground">
      Publish educational treatment, visa, and travel guides.
    </p>
  </div>
  <Button href={resolve("/admin/guides/new" as "/")}>
    <PlusIcon data-icon="inline-start" />
    New Guide
  </Button>
</div>

<Card.Root>
  <Card.Header class="flex flex-row flex-wrap items-center justify-between gap-4">
    <Input bind:value={search} placeholder="Search guides..." class="max-w-xs" />
    <span class="text-xs text-muted-foreground">{filtered.length} guide(s)</span>
  </Card.Header>
  <Card.Content>
    {#if filtered.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <BookOpenTextIcon />
          </Empty.Media>
          <Empty.Title>No medical guides found</Empty.Title>
          <Empty.Description>
            {search ? "Try another search query." : "Write your first patient guide."}
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Title</Table.Head>
            <Table.Head>Specialty</Table.Head>
            <Table.Head>Read Time</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head class="text-right">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each filtered as article (article.id)}
            <Table.Row>
              <Table.Cell>
                <div class="font-medium">{article.title}</div>
                <div class="font-mono text-xs text-muted-foreground">{article.slug}</div>
              </Table.Cell>
              <Table.Cell>{article.specialtyName ?? "General"}</Table.Cell>
              <Table.Cell>{article.readingTimeMinutes} min</Table.Cell>
              <Table.Cell>
                <Badge
                  variant={article.status === "published" ? "default" : "secondary"}
                  class="capitalize"
                >
                  {article.status}
                </Badge>
              </Table.Cell>
              <Table.Cell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button
                    href={resolve(`/admin/guides/${article.id}` as "/")}
                    variant="ghost"
                    size="sm"
                  >
                    <PencilIcon data-icon="inline-start" />
                    Edit
                  </Button>
                  {#if isAdmin}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onclick={() => promptDelete(article.id, article.title)}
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
  title="Delete Medical Guide"
  description={`Are you sure you want to delete "${deleteTarget?.title ?? ""}"?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
