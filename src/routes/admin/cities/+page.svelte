<script lang="ts">
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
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

  const filteredCities = $derived(
    data.cities.filter((city) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        city.name.toLowerCase().includes(q) ||
        city.state.toLowerCase().includes(q) ||
        city.slug.toLowerCase().includes(q)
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
        const msg =
          typeof result.data?.message === "string" ? result.data.message : "Delete failed.";
        toast.error(msg);
        return;
      }
      toast.success(`Deleted ${deleteTarget.name}`);
      deleteOpen = false;
      deleteTarget = null;
      await invalidateAll();
    } catch {
      toast.error("Unable to delete city right now.");
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head>
  <title>Cities | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Medical Hub Cities</h1>
    <p class="text-sm text-muted-foreground">Manage Indian healthcare destination cities.</p>
  </div>
  <Button href={resolve("/admin/cities/new" as "/")}>
    <PlusIcon data-icon="inline-start" />
    Add City
  </Button>
</div>

<Card.Root>
  <Card.Header class="flex flex-row flex-wrap items-center justify-between gap-4">
    <Input bind:value={search} placeholder="Search cities..." class="max-w-xs" />
    <span class="text-xs text-muted-foreground">{filteredCities.length} city record(s)</span>
  </Card.Header>
  <Card.Content>
    {#if filteredCities.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <MapPinIcon />
          </Empty.Media>
          <Empty.Title>No cities found</Empty.Title>
          <Empty.Description>
            {search ? "Try another search term." : "Create your first medical destination city."}
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
            <Table.Head>State</Table.Head>
            <Table.Head>Slug</Table.Head>
            <Table.Head>Order</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head class="text-right">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each filteredCities as city (city.id)}
            <Table.Row>
              <Table.Cell class="font-medium">{city.name}</Table.Cell>
              <Table.Cell>{city.state}</Table.Cell>
              <Table.Cell class="font-mono text-xs text-muted-foreground">{city.slug}</Table.Cell>
              <Table.Cell>{city.displayOrder}</Table.Cell>
              <Table.Cell>
                <Badge variant={city.isPublished ? "default" : "secondary"}>
                  {city.isPublished ? "Published" : "Draft"}
                </Badge>
              </Table.Cell>
              <Table.Cell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button
                    href={resolve(`/admin/cities/${city.id}` as "/")}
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
                      onclick={() => promptDelete(city.id, city.name)}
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
  title="Delete City"
  description={`Delete "${deleteTarget?.name ?? ""}"? Cities with assigned hospitals cannot be deleted.`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
