<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import DownloadIcon from "@lucide/svelte/icons/download";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { deserialize, enhance } from "$app/forms";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import ConfirmDialog from "#lib/components/admin/ConfirmDialog.svelte";
  import { INQUIRY_STATUS_META } from "#lib/config/site.js";
  import { INQUIRY_STATUSES } from "#lib/schemas/inquiries.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import * as Select from "#lib/components/ui/select/index.js";
  import { Separator } from "#lib/components/ui/separator/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data, form }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let status = $state(data.inquiry.status);
  let statusNote = $state("");
  // svelte-ignore state_referenced_locally
  let assignedToUserId = $state(data.inquiry.assignedToUserId ?? "");
  let internalNote = $state("");
  let savingStatus = $state(false);
  let savingAssign = $state(false);
  let savingNote = $state(false);
  let deleteOpen = $state(false);
  let deleting = $state(false);

  const isAdmin = $derived(data.user?.role === "admin");
  const statusMeta = $derived(INQUIRY_STATUS_META[data.inquiry.status]);

  const selectedAssigneeLabel = $derived(
    data.staffOptions.find((u) => u.id === assignedToUserId)?.name ?? "Unassigned"
  );

  $effect(() => {
    if (form && "saved" in form && form.saved) {
      toast.success("Case updated");
      statusNote = "";
      internalNote = "";
    }
  });

  function formatDateTime(value: Date | string): string {
    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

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
      toast.success(`Deleted inquiry ${data.inquiry.referenceCode}`);
      await goto(resolve("/admin/inquiries" as "/"), { invalidateAll: true });
    } catch {
      toast.error("Unable to delete inquiry.");
    } finally {
      deleting = false;
      deleteOpen = false;
    }
  }
</script>

<svelte:head>
  <title>{data.inquiry.referenceCode} | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div class="flex flex-col gap-1">
    <div class="flex items-center gap-2">
      <Button href={resolve("/admin/inquiries" as "/")} variant="ghost" size="sm">
        <ArrowLeftIcon data-icon="inline-start" />
        Back
      </Button>
      <span class="font-mono text-sm font-semibold">{data.inquiry.referenceCode}</span>
      <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
      <Badge variant="outline" class="capitalize">{data.inquiry.patientOrigin}</Badge>
    </div>
    <h1 class="text-2xl font-semibold tracking-tight">{data.inquiry.patientName}</h1>
    <p class="text-xs text-muted-foreground">
      Submitted {formatDateTime(data.inquiry.createdAt)} • Consent v{data.inquiry.consentVersion}
    </p>
  </div>

  {#if isAdmin}
    <Button type="button" variant="destructive" onclick={() => (deleteOpen = true)}>
      <Trash2Icon data-icon="inline-start" />
      Delete Inquiry
    </Button>
  {/if}
</div>

{#if form && typeof form.message === "string"}
  <Alert.Root variant="destructive">
    <AlertCircleIcon />
    <Alert.Title>Action Failed</Alert.Title>
    <Alert.Description>{form.message}</Alert.Description>
  </Alert.Root>
{/if}

<div class="grid gap-6 lg:grid-cols-3">
  <div class="flex flex-col gap-6 lg:col-span-2">
    <Card.Root>
      <Card.Header>
        <Card.Title>Patient & Care Request</Card.Title>
      </Card.Header>
      <Card.Content class="flex flex-col gap-4">
        <dl class="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt class="text-xs text-muted-foreground">Email</dt>
            <dd class="font-medium">{data.inquiry.email}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Phone</dt>
            <dd class="font-medium">{data.inquiry.phone}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">WhatsApp</dt>
            <dd class="font-medium">{data.inquiry.whatsappNumber || "—"}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Country</dt>
            <dd class="font-medium">{data.inquiry.country}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Preferred Hospital</dt>
            <dd class="font-medium">{data.inquiry.preferredHospital?.name ?? "No preference"}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Preferred Doctor</dt>
            <dd class="font-medium">{data.inquiry.preferredDoctor?.name ?? "No preference"}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Specialty / Treatment</dt>
            <dd class="font-medium">
              {[data.inquiry.preferredSpecialty?.name, data.inquiry.preferredTreatment?.name]
                .filter(Boolean)
                .join(" / ") || "Not specified"}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Preferred City</dt>
            <dd class="font-medium">{data.inquiry.preferredCity?.name ?? "Any"}</dd>
          </div>
        </dl>

        <Separator />

        <div>
          <h3 class="mb-2 text-xs font-medium text-muted-foreground uppercase">Patient Message</h3>
          <p class="text-sm whitespace-pre-wrap">{data.inquiry.message}</p>
        </div>

        {#if data.inquiry.sourcePage || data.inquiry.utmSource}
          <Separator />
          <div class="flex flex-wrap gap-4 text-xs text-muted-foreground">
            {#if data.inquiry.sourcePage}
              <span>Source: {data.inquiry.sourcePage}</span>
            {/if}
            {#if data.inquiry.utmSource}
              <span>UTM Source: {data.inquiry.utmSource}</span>
            {/if}
            {#if data.inquiry.utmMedium}
              <span>UTM Medium: {data.inquiry.utmMedium}</span>
            {/if}
            {#if data.inquiry.utmCampaign}
              <span>UTM Campaign: {data.inquiry.utmCampaign}</span>
            {/if}
          </div>
        {/if}
      </Card.Content>
    </Card.Root>

    <Card.Root>
      <Card.Header>
        <Card.Title>Medical Report Attachments</Card.Title>
        <Card.Description>
          Stored in private R2 storage. Every download generates a 60-second signed URL and writes
          an audit log entry.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        {#if data.inquiry.attachments.length === 0}
          <p class="text-sm text-muted-foreground">No medical reports uploaded.</p>
        {:else}
          <div class="flex flex-col gap-2">
            {#each data.inquiry.attachments as file (file.id)}
              <div class="flex items-center justify-between gap-3 rounded-md border p-3">
                <div class="flex items-center gap-3 overflow-hidden">
                  <FileTextIcon class="size-4 shrink-0 text-muted-foreground" />
                  <div class="min-w-0">
                    <div class="truncate text-sm font-medium">{file.originalFilename}</div>
                    <div class="text-xs text-muted-foreground">
                      {file.mimeType} • {formatSize(file.sizeBytes)}
                    </div>
                  </div>
                </div>
                <Button
                  href={resolve(`/admin/inquiries/${data.inquiry.id}/reports/${file.id}` as "/")}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="sm"
                >
                  <DownloadIcon data-icon="inline-start" />
                  Download
                </Button>
              </div>
            {/each}
          </div>
        {/if}
      </Card.Content>
    </Card.Root>

    <Card.Root>
      <Card.Header>
        <Card.Title>Coordinator Notes & Timeline</Card.Title>
      </Card.Header>
      <Card.Content class="flex flex-col gap-5">
        <form
          method="POST"
          action="?/note"
          use:enhance={() => {
            savingNote = true;
            return async ({ update }) => {
              try {
                await update();
              } finally {
                savingNote = false;
              }
            };
          }}
          class="flex flex-col gap-3"
        >
          <Field.Field>
            <Field.FieldLabel for="case-note">Add Internal Note</Field.FieldLabel>
            <Textarea
              id="case-note"
              name="note"
              rows={2}
              bind:value={internalNote}
              placeholder="Record call outcomes, hospital feedback, visa invitation letter updates..."
              required
            />
          </Field.Field>
          <div>
            <Button type="submit" size="sm" disabled={savingNote}>
              {#if savingNote}
                <Spinner data-icon="inline-start" />
                Saving...
              {:else}
                Add Note
              {/if}
            </Button>
          </div>
        </form>

        <Separator />

        {#if data.inquiry.notes.length === 0}
          <p class="text-sm text-muted-foreground">No case notes yet.</p>
        {:else}
          <div class="flex flex-col gap-4">
            {#each data.inquiry.notes as entry (entry.id)}
              <div class="flex flex-col gap-1 border-l-2 border-border pl-3">
                <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span class="font-medium text-foreground">
                    {entry.author?.name ?? "System"}
                  </span>
                  <span>{formatDateTime(entry.createdAt)}</span>
                  {#if entry.statusFrom && entry.statusTo && entry.statusFrom !== entry.statusTo}
                    <Badge variant="outline">
                      {INQUIRY_STATUS_META[entry.statusFrom].label} -> {INQUIRY_STATUS_META[
                        entry.statusTo
                      ].label}
                    </Badge>
                  {/if}
                </div>
                <p class="text-sm whitespace-pre-wrap">{entry.note}</p>
              </div>
            {/each}
          </div>
        {/if}
      </Card.Content>
    </Card.Root>
  </div>

  <div class="flex flex-col gap-6">
    <Card.Root>
      <Card.Header>
        <Card.Title>Workflow Status</Card.Title>
      </Card.Header>
      <Card.Content>
        <form
          method="POST"
          action="?/status"
          use:enhance={() => {
            savingStatus = true;
            return async ({ update }) => {
              try {
                await update();
              } finally {
                savingStatus = false;
              }
            };
          }}
          class="flex flex-col gap-4"
        >
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel>Status</Field.FieldLabel>
              <input type="hidden" name="status" value={status} />
              <Select.Root type="single" bind:value={status}>
                <Select.Trigger class="w-full">
                  {INQUIRY_STATUS_META[status].label}
                </Select.Trigger>
                <Select.Content>
                  <Select.Group>
                    {#each INQUIRY_STATUSES as st (st)}
                      <Select.Item value={st} label={INQUIRY_STATUS_META[st].label}>
                        {INQUIRY_STATUS_META[st].label}
                      </Select.Item>
                    {/each}
                  </Select.Group>
                </Select.Content>
              </Select.Root>
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="status-note">Status Note (Optional)</Field.FieldLabel>
              <Textarea
                id="status-note"
                name="note"
                rows={2}
                bind:value={statusNote}
                placeholder="Context for this status change..."
              />
            </Field.Field>
          </Field.FieldGroup>

          <Button type="submit" disabled={savingStatus}>
            {#if savingStatus}
              <Spinner data-icon="inline-start" />
              Updating...
            {:else}
              Update Status
            {/if}
          </Button>
        </form>
      </Card.Content>
    </Card.Root>

    <Card.Root>
      <Card.Header>
        <Card.Title>Coordinator Assignment</Card.Title>
      </Card.Header>
      <Card.Content>
        <form
          method="POST"
          action="?/assign"
          use:enhance={() => {
            savingAssign = true;
            return async ({ update }) => {
              try {
                await update();
              } finally {
                savingAssign = false;
              }
            };
          }}
          class="flex flex-col gap-4"
        >
          <Field.Field>
            <Field.FieldLabel>Assigned To</Field.FieldLabel>
            <input type="hidden" name="assignedToUserId" value={assignedToUserId} />
            <Select.Root type="single" bind:value={assignedToUserId}>
              <Select.Trigger class="w-full">{selectedAssigneeLabel}</Select.Trigger>
              <Select.Content>
                <Select.Group>
                  <Select.Item value="" label="Unassigned">Unassigned</Select.Item>
                  {#each data.staffOptions as staff (staff.id)}
                    <Select.Item value={staff.id} label={staff.name}>
                      {staff.name} ({staff.role})
                    </Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          </Field.Field>

          <Button type="submit" variant="secondary" disabled={savingAssign}>
            {#if savingAssign}
              <Spinner data-icon="inline-start" />
              Assigning...
            {:else}
              Save Assignment
            {/if}
          </Button>
        </form>
      </Card.Content>
    </Card.Root>
  </div>
</div>

<ConfirmDialog
  bind:open={deleteOpen}
  title="Delete Inquiry"
  description={`Permanently delete inquiry ${data.inquiry.referenceCode} and purge all uploaded medical reports from private storage?`}
  confirmLabel="Delete Permanently"
  pending={deleting}
  onConfirm={confirmDelete}
/>
