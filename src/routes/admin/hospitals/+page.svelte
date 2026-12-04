<script lang="ts">
  import Building2Icon from "@lucide/svelte/icons/building-2";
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
  let deleteTarget = $state<{ id: string; name: string } | null>(null);
  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");

  const filtered = $derived(
    data.hospitals.filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.cityName.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    })
  );

  function promptDelete(id: string, name: string) {
    deleteTarget = { id, name };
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
      toast.success(`Deleted ${deleteTarget.name}`);
      deleteOpen = false;
      deleteTarget = null;
      await invalidateAll();
    } catch {
      toast.error("Unable to delete hospital.");
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head>
  <title>Hospitals | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Partner Hospitals</h1>
    <p class="text-sm text-muted-foreground">Manage accredited hospitals across India.</p>
  </div>
  <Button href={resolve("/admin/hospitals/new" as "/")}>
    <PlusIcon data-icon="inline-start" />
    Add Hospital
  </Button>
</div>

<Card.Root>
  <Card.Header class="flex flex-row flex-wrap items-center justify-between gap-4">
    <Input bind:value={search} placeholder="Search hospital or city..." class="max-w-xs" />
    <span class="text-xs text-muted-foreground">{filtered.length} hospital(s)</span>
  </Card.Header>
  <Card.Content>
    {#if filtered.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <Building2Icon />
          </Empty.Media>
          <Empty.Title>No hospitals found</Empty.Title>
          <Empty.Description>
            {search ? "Try another search query." : "Add your first partner hospital."}
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Hospital</Table.Head>
            <Table.Head>City</Table.Head>
            <Table.Head>Accreditations</Table.Head>
            <Table.Head>Beds</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head class="text-right">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each filtered as hospital (hospital.id)}
            <Table.Row>
              <Table.Cell>
                <div class="font-medium">{hospital.name}</div>
                <div class="font-mono text-xs text-muted-foreground">{hospital.slug}</div>
              </Table.Cell>
              <Table.Cell>{hospital.cityName}</Table.Cell>
              <Table.Cell>
                <div class="flex flex-wrap gap-1">
                  {#each hospital.accreditations as acc (acc)}
                    <Badge variant="outline">{acc}</Badge>
                  {/each}
                </div>
              </Table.Cell>
              <Table.Cell>{hospital.bedCount ?? "—"}</Table.Cell>
              <Table.Cell>
                <Badge variant={hospital.isPublished ? "default" : "secondary"}>
                  {hospital.isPublished ? "Published" : "Draft"}
                </Badge>
              </Table.Cell>
              <Table.Cell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button
                    href={resolve(`/admin/hospitals/${hospital.id}` as "/")}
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
                      onclick={() => promptDelete(hospital.id, hospital.name)}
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
  title="Delete Hospital"
  description={`Delete "${deleteTarget?.name ?? ""}"? Doctors with this as primary hospital will be unlinked.`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
