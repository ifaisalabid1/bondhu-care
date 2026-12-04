<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import PaperclipIcon from "@lucide/svelte/icons/paperclip";
  import SearchIcon from "@lucide/svelte/icons/search";
  import { SvelteURLSearchParams } from "svelte/reactivity";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { INQUIRY_STATUS_META } from "#lib/config/site.js";
  import { INQUIRY_STATUSES, PATIENT_ORIGINS } from "#lib/schemas/inquiries.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Empty from "#lib/components/ui/empty/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import * as Select from "#lib/components/ui/select/index.js";
  import * as Table from "#lib/components/ui/table/index.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let q = $state(data.filters.q);
  // svelte-ignore state_referenced_locally
  let status = $state(data.filters.status);
  // svelte-ignore state_referenced_locally
  let origin = $state(data.filters.origin);

  const totalPages = $derived(
    Math.max(1, Math.ceil(data.result.total / Math.max(1, data.result.pageSize)))
  );

  function buildUrl(pageNum = 1) {
    const params = new SvelteURLSearchParams();
    if (status !== "all") params.set("status", status);
    if (origin !== "all") params.set("origin", origin);
    if (q.trim()) params.set("q", q.trim());
    if (pageNum > 1) params.set("page", String(pageNum));
    const query = params.toString();
    return query ? `/admin/inquiries?${query}` : "/admin/inquiries";
  }

  async function applyFilters(event?: SubmitEvent) {
    event?.preventDefault();
    await goto(resolve(buildUrl(1) as "/"));
  }

  function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }
</script>

<svelte:head>
  <title>Patient Inquiries | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Patient Inquiries</h1>
    <p class="text-sm text-muted-foreground">
      Review patient requests, update coordination status, and inspect medical reports.
    </p>
  </div>
  <span class="text-sm text-muted-foreground">{data.result.total} total inquiries</span>
</div>

<Card.Root>
  <Card.Header>
    <form onsubmit={applyFilters} class="flex flex-wrap items-center gap-3">
      <Input
        bind:value={q}
        placeholder="Search reference code, patient, email, country..."
        class="w-full sm:w-72"
      />

      <Select.Root
        type="single"
        value={status}
        onValueChange={(next: string) => {
          status = next;
          void applyFilters();
        }}
      >
        <Select.Trigger class="w-48">
          {status === "all"
            ? "All Statuses"
            : INQUIRY_STATUS_META[status as keyof typeof INQUIRY_STATUS_META].label}
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Item value="all" label="All Statuses">All Statuses</Select.Item>
            {#each INQUIRY_STATUSES as st (st)}
              <Select.Item value={st} label={INQUIRY_STATUS_META[st].label}>
                {INQUIRY_STATUS_META[st].label}
              </Select.Item>
            {/each}
          </Select.Group>
        </Select.Content>
      </Select.Root>

      <Select.Root
        type="single"
        value={origin}
        onValueChange={(next: string) => {
          origin = next;
          void applyFilters();
        }}
      >
        <Select.Trigger class="w-40 capitalize">
          {origin === "all" ? "All Origins" : origin}
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Item value="all" label="All Origins">All Origins</Select.Item>
            {#each PATIENT_ORIGINS as orig (orig)}
              <Select.Item value={orig} label={orig} class="capitalize">{orig}</Select.Item>
            {/each}
          </Select.Group>
        </Select.Content>
      </Select.Root>

      <Button type="submit" variant="secondary">
        <SearchIcon data-icon="inline-start" />
        Search
      </Button>
    </form>
  </Card.Header>

  <Card.Content>
    {#if data.result.items.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <InboxIcon />
          </Empty.Media>
          <Empty.Title>No matching inquiries</Empty.Title>
          <Empty.Description>Adjust your search filters or wait for new leads.</Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Reference</Table.Head>
            <Table.Head>Patient</Table.Head>
            <Table.Head>Preference</Table.Head>
            <Table.Head>Status</Table.Head>
            <Table.Head>Coordinator</Table.Head>
            <Table.Head>Date</Table.Head>
            <Table.Head class="text-right">Case</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each data.result.items as item (item.id)}
            {@const meta = INQUIRY_STATUS_META[item.status]}
            <Table.Row>
              <Table.Cell>
                <div class="font-mono text-xs font-medium">{item.referenceCode}</div>
                {#if item.attachmentCount > 0}
                  <div class="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <PaperclipIcon class="size-3" />
                    {item.attachmentCount} report(s)
                  </div>
                {/if}
              </Table.Cell>
              <Table.Cell>
                <div class="font-medium">{item.patientName}</div>
                <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span>{item.country}</span>
                  <Badge variant="outline" class="capitalize">{item.patientOrigin}</Badge>
                </div>
              </Table.Cell>
              <Table.Cell class="text-xs text-muted-foreground">
                {[item.preferredTreatmentName, item.preferredHospitalName]
                  .filter(Boolean)
                  .join(" • ") || "General opinion"}
              </Table.Cell>
              <Table.Cell>
                <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
              </Table.Cell>
              <Table.Cell class="text-sm">{item.assignedToName ?? "Unassigned"}</Table.Cell>
              <Table.Cell class="text-xs text-muted-foreground">
                {formatDate(item.createdAt)}
              </Table.Cell>
              <Table.Cell class="text-right">
                <Button
                  href={resolve(`/admin/inquiries/${item.id}` as "/")}
                  variant="ghost"
                  size="sm"
                >
                  Open
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </Table.Cell>
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>
    {/if}
  </Card.Content>

  {#if totalPages > 1}
    <Card.Footer class="flex items-center justify-between">
      <span class="text-xs text-muted-foreground">
        Page {data.result.page} of {totalPages}
      </span>
      <div class="flex gap-2">
        <Button
          href={resolve(buildUrl(Math.max(1, data.result.page - 1)) as "/")}
          variant="outline"
          size="sm"
          disabled={data.result.page <= 1}
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Previous
        </Button>
        <Button
          href={resolve(buildUrl(Math.min(totalPages, data.result.page + 1)) as "/")}
          variant="outline"
          size="sm"
          disabled={data.result.page >= totalPages}
        >
          Next
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </Card.Footer>
  {/if}
</Card.Root>
