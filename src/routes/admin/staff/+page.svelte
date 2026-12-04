<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import BanIcon from "@lucide/svelte/icons/ban";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import UserCogIcon from "@lucide/svelte/icons/user-cog";
  import UserPlusIcon from "@lucide/svelte/icons/user-plus";
  import { deserialize, enhance } from "$app/forms";
  import { invalidateAll } from "$app/navigation";
  import { STAFF_ROLES } from "#lib/permissions.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import * as Empty from "#lib/components/ui/empty/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import * as Select from "#lib/components/ui/select/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import * as Table from "#lib/components/ui/table/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data, form }: PageProps = $props();

  let newName = $state("");
  let newEmail = $state("");
  let newRole = $state<(typeof STAFF_ROLES)[number]>("coordinator");
  let creating = $state(false);
  let busyUserId = $state<string | null>(null);

  let banTarget = $state<{ id: string; name: string; banned: boolean } | null>(null);
  let banReason = $state("");
  let banDialogOpen = $state(false);
  let savingBan = $state(false);

  $effect(() => {
    if (form && "saved" in form && form.saved && form.action === "create") {
      toast.success("Staff account created and welcome password email triggered");
      newName = "";
      newEmail = "";
      newRole = "coordinator";
    }
  });

  function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  async function toggleRole(userId: string, nextRole: string) {
    busyUserId = userId;
    try {
      const body = new FormData();
      body.set("userId", userId);
      body.set("role", nextRole);
      const response = await fetch("?/role", { method: "POST", body });
      const result = deserialize(await response.text());
      if (result.type === "failure") {
        toast.error(
          typeof result.data?.message === "string" ? result.data.message : "Failed to update role."
        );
        return;
      }
      toast.success(`Role updated to ${nextRole}`);
      await invalidateAll();
    } catch {
      toast.error("Unable to update role.");
    } finally {
      busyUserId = null;
    }
  }

  function promptBanToggle(userId: string, name: string, currentlyBanned: boolean) {
    banTarget = { id: userId, name, banned: currentlyBanned };
    banReason = "";
    banDialogOpen = true;
  }

  async function submitBanChange(event: SubmitEvent) {
    event.preventDefault();
    if (!banTarget) return;
    savingBan = true;
    try {
      const nextBanned = !banTarget.banned;
      const body = new FormData();
      body.set("userId", banTarget.id);
      body.set("banned", nextBanned ? "true" : "false");
      body.set("banReason", banReason);
      const response = await fetch("?/ban", { method: "POST", body });
      const result = deserialize(await response.text());
      if (result.type === "failure") {
        toast.error(
          typeof result.data?.message === "string" ? result.data.message : "Action failed."
        );
        return;
      }
      toast.success(nextBanned ? `Suspended ${banTarget.name}` : `Reactivated ${banTarget.name}`);
      banDialogOpen = false;
      banTarget = null;
      await invalidateAll();
    } catch {
      toast.error("Unable to update account status.");
    } finally {
      savingBan = false;
    }
  }
</script>

<svelte:head>
  <title>Staff Accounts | Bondhu Care Admin</title>
</svelte:head>

<div>
  <h1 class="text-2xl font-semibold tracking-tight">Staff Accounts</h1>
  <p class="text-sm text-muted-foreground">
    Create coordinator/admin accounts, adjust roles, or suspend access. Public registration is
    disabled.
  </p>
</div>

{#if form && typeof form.message === "string"}
  <Alert.Root variant="destructive">
    <AlertCircleIcon />
    <Alert.Title>Unable to complete action</Alert.Title>
    <Alert.Description>{form.message}</Alert.Description>
  </Alert.Root>
{/if}

<div class="grid gap-6 lg:grid-cols-3">
  <div class="lg:col-span-2">
    <Card.Root>
      <Card.Header>
        <Card.Title>Team Directory</Card.Title>
        <Card.Description>{data.staff.length} staff member(s)</Card.Description>
      </Card.Header>
      <Card.Content>
        {#if data.staff.length === 0}
          <Empty.Root>
            <Empty.Header>
              <Empty.Media variant="icon">
                <UserCogIcon />
              </Empty.Media>
              <Empty.Title>No staff accounts found</Empty.Title>
            </Empty.Header>
          </Empty.Root>
        {:else}
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.Head>Staff Member</Table.Head>
                <Table.Head>Role</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head>Created</Table.Head>
                <Table.Head class="text-right">Access</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {#each data.staff as member (member.id)}
                {@const isSelf = member.id === data.user?.id}
                {@const isBanned = Boolean(member.banned)}
                <Table.Row>
                  <Table.Cell>
                    <div class="font-medium">
                      {member.name}
                      {#if isSelf}
                        <span class="ml-1 text-xs text-muted-foreground">(you)</span>
                      {/if}
                    </div>
                    <div class="text-xs text-muted-foreground">{member.email}</div>
                  </Table.Cell>
                  <Table.Cell>
                    {#if isSelf}
                      <Badge variant="outline" class="capitalize">{member.role}</Badge>
                    {:else}
                      <Select.Root
                        type="single"
                        value={member.role}
                        disabled={busyUserId === member.id}
                        onValueChange={(next: string) => {
                          if (next && next !== member.role) {
                            void toggleRole(member.id, next);
                          }
                        }}
                      >
                        <Select.Trigger class="h-8 w-36 capitalize">{member.role}</Select.Trigger>
                        <Select.Content>
                          <Select.Group>
                            {#each STAFF_ROLES as role (role)}
                              <Select.Item value={role} label={role} class="capitalize">
                                {role}
                              </Select.Item>
                            {/each}
                          </Select.Group>
                        </Select.Content>
                      </Select.Root>
                    {/if}
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant={isBanned ? "destructive" : "default"}>
                      {isBanned ? "Suspended" : "Active"}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell class="text-xs text-muted-foreground">
                    {formatDate(member.createdAt)}
                  </Table.Cell>
                  <Table.Cell class="text-right">
                    {#if !isSelf}
                      <Button
                        type="button"
                        variant={isBanned ? "outline" : "ghost"}
                        size="sm"
                        onclick={() => promptBanToggle(member.id, member.name, isBanned)}
                      >
                        {#if isBanned}
                          <ShieldCheckIcon data-icon="inline-start" />
                          Reactivate
                        {:else}
                          <BanIcon data-icon="inline-start" />
                          Suspend
                        {/if}
                      </Button>
                    {/if}
                  </Table.Cell>
                </Table.Row>
              {/each}
            </Table.Body>
          </Table.Root>
        {/if}
      </Card.Content>
    </Card.Root>
  </div>

  <div>
    <Card.Root>
      <Card.Header>
        <Card.Title>Invite Staff Member</Card.Title>
        <Card.Description>
          Creates the account and emails a password setup link to the staff member.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form
          method="POST"
          action="?/create"
          use:enhance={() => {
            creating = true;
            return async ({ update }) => {
              try {
                await update();
              } finally {
                creating = false;
              }
            };
          }}
          class="flex flex-col gap-4"
        >
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel for="staff-name">Full Name</Field.FieldLabel>
              <Input
                id="staff-name"
                name="name"
                bind:value={newName}
                placeholder="Ananya Sen"
                required
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="staff-email">Work Email</Field.FieldLabel>
              <Input
                id="staff-email"
                name="email"
                type="email"
                bind:value={newEmail}
                placeholder="ananya@bondhucare.com"
                required
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel>Role</Field.FieldLabel>
              <input type="hidden" name="role" value={newRole} />
              <Select.Root type="single" bind:value={newRole}>
                <Select.Trigger class="w-full capitalize">{newRole}</Select.Trigger>
                <Select.Content>
                  <Select.Group>
                    {#each STAFF_ROLES as role (role)}
                      <Select.Item value={role} label={role} class="capitalize">
                        {role}
                      </Select.Item>
                    {/each}
                  </Select.Group>
                </Select.Content>
              </Select.Root>
              <Field.FieldDescription>
                Coordinators manage directory & cases; admins additionally own deletes, staff, and
                audit logs.
              </Field.FieldDescription>
            </Field.Field>
          </Field.FieldGroup>

          <Button type="submit" disabled={creating}>
            {#if creating}
              <Spinner data-icon="inline-start" />
              Creating...
            {:else}
              <UserPlusIcon data-icon="inline-start" />
              Create Staff Account
            {/if}
          </Button>
        </form>
      </Card.Content>
    </Card.Root>
  </div>
</div>

<Dialog.Root bind:open={banDialogOpen}>
  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>
        {banTarget?.banned ? "Reactivate Staff Account" : "Suspend Staff Account"}
      </Dialog.Title>
      <Dialog.Description>
        {#if banTarget?.banned}
          Restore admin panel login access for {banTarget.name}.
        {:else}
          Revoke admin panel login access for {banTarget?.name ?? "this user"}.
        {/if}
      </Dialog.Description>
    </Dialog.Header>

    <form onsubmit={submitBanChange} class="flex flex-col gap-4">
      {#if !banTarget?.banned}
        <Field.Field>
          <Field.FieldLabel for="ban-reason">Reason (Optional)</Field.FieldLabel>
          <Input
            id="ban-reason"
            bind:value={banReason}
            placeholder="e.g., Offboarded from coordination team"
          />
        </Field.Field>
      {/if}

      <Dialog.Footer>
        <Button
          type="button"
          variant="outline"
          disabled={savingBan}
          onclick={() => (banDialogOpen = false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={banTarget?.banned ? "default" : "destructive"}
          disabled={savingBan}
        >
          {#if savingBan}
            <Spinner data-icon="inline-start" />
            Saving...
          {:else}
            {banTarget?.banned ? "Reactivate" : "Suspend"}
          {/if}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
