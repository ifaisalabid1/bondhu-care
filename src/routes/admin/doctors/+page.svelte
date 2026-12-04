<script lang="ts">
  import PencilIcon from "@lucide/svelte/icons/pencil";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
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
    data.doctors.filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.designation.toLowerCase().includes(q) ||
        (item.primaryHospitalName?.toLowerCase().includes(q) ?? false)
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
      toast.error("Unable to delete doctor.");
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head>
  <title>Doctors | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Specialist Doctors</h1>
    <p class="text-sm text-muted-foreground">Manage surgeon and physician profiles.</p>
  </div>
  <Button href={resolve("/admin/doctors/new" as "/")}>
    <PlusIcon data-icon="inline-start" />
    Add Doctor
  </Button>
</div>

<Card.Root>
  <Card.Header class="flex flex-row flex-wrap items-center justify-between gap-4">
    <Input bind:value={search} placeholder="Search doctor or hospital..." class="max-w-xs" />
    <span class="text-xs text-muted-foreground">{filtered.length} doctor(s)</span>
  </Card.Header>
  <Card.Content>
    {#if filtered.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <StethoscopeIcon />
          </Empty.Media>
          <Empty.Title>No doctors found</Empty.Title>
          <Empty.Description>
            {search ? "Try another search query." : "Add your first specialist doctor profile."}
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Doctor</Table.Head>
            <Table.Head>Primary Hospital</Table.Head>
            <Table.Head>Experience</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head class="text-right">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each filtered as doctor (doctor.id)}
            <Table.Row>
              <Table.Cell>
                <div class="font-medium">{doctor.name}</div>
                <div class="text-xs text-muted-foreground">{doctor.designation || doctor.slug}</div>
              </Table.Cell>
              <Table.Cell>{doctor.primaryHospitalName ?? "Independent"}</Table.Cell>
              <Table.Cell>
                {doctor.experienceYears != null ? `${doctor.experienceYears} yrs` : "—"}
              </Table.Cell>
              <Table.Cell>
                <Badge variant={doctor.isPublished ? "default" : "secondary"}>
                  {doctor.isPublished ? "Published" : "Draft"}
                </Badge>
              </Table.Cell>
              <Table.Cell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button
                    href={resolve(`/admin/doctors/${doctor.id}` as "/")}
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
                      onclick={() => promptDelete(doctor.id, doctor.name)}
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
  title="Delete Doctor"
  description={`Delete "${deleteTarget?.name ?? ""}"?`}
  confirmLabel="Delete"
  pending={deleting}
  onConfirm={confirmDelete}
/>
