<script lang="ts">
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import ScrollTextIcon from "@lucide/svelte/icons/scroll-text";
  import SearchIcon from "@lucide/svelte/icons/search";
  import { SvelteURLSearchParams } from "svelte/reactivity";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Empty from "#lib/components/ui/empty/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import * as Select from "#lib/components/ui/select/index.js";
  import * as Table from "#lib/components/ui/table/index.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const ENTITY_OPTIONS = [
    "inquiry",
    "inquiry_attachment",
    "hospital",
    "doctor",
    "treatment",
    "specialty",
    "city",
    "article",
    "faq",
    "testimonial",
    "user"
  ] as const;

  // svelte-ignore state_referenced_locally
  let action = $state(data.filters.action);
  // svelte-ignore state_referenced_locally
  let entityType = $state(data.filters.entityType || "all");

  const totalPages = $derived(
    Math.max(1, Math.ceil(data.result.total / Math.max(1, data.result.pageSize)))
  );

  function buildUrl(pageNum = 1) {
    const params = new SvelteURLSearchParams();
    if (action.trim()) params.set("action", action.trim());
    if (entityType !== "all") params.set("entityType", entityType);
    if (pageNum > 1) params.set("page", String(pageNum));
    const query = params.toString();
    return query ? `/admin/audit-logs?${query}` : "/admin/audit-logs";
  }

  async function applyFilters(event?: SubmitEvent) {
    event?.preventDefault();
    await goto(resolve(buildUrl(1) as "/"));
  }

  function formatDateTime(value: Date | string): string {
    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }
</script>

<svelte:head>
  <title>Audit Logs | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Security Audit Logs</h1>
    <p class="text-sm text-muted-foreground">
      Immutable record of sensitive events: report downloads, deletions, status updates, and staff
      changes.
    </p>
  </div>
  <span class="text-sm text-muted-foreground">{data.result.total} event(s)</span>
</div>

<Card.Root>
  <Card.Header>
    <form onsubmit={applyFilters} class="flex flex-wrap items-center gap-3">
      <Input
        bind:value={action}
        placeholder="Filter exact action (e.g., inquiry.report_download)"
        class="w-full sm:w-80"
      />

      <Select.Root
        type="single"
        value={entityType}
        onValueChange={(next: string) => {
          entityType = next;
          void applyFilters();
        }}
      >
        <Select.Trigger class="w-48">
          {entityType === "all" ? "All Entities" : entityType}
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Item value="all" label="All Entities">All Entities</Select.Item>
            {#each ENTITY_OPTIONS as opt (opt)}
              <Select.Item value={opt} label={opt}>{opt}</Select.Item>
            {/each}
          </Select.Group>
        </Select.Content>
      </Select.Root>

      <Button type="submit" variant="secondary">
        <SearchIcon data-icon="inline-start" />
        Filter
      </Button>
    </form>
  </Card.Header>

  <Card.Content>
    {#if data.result.items.length === 0}
      <Empty.Root>
        <Empty.Header>
          <Empty.Media variant="icon">
            <ScrollTextIcon />
          </Empty.Media>
          <Empty.Title>No audit events recorded</Empty.Title>
          <Empty.Description>
            Try clearing filters or perform an audited action to populate logs.
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    {:else}
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Timestamp</Table.Head>
            <Table.Head>Actor</Table.Head>
            <Table.Head>Action</Table.Head>
            <Table.Head>Entity</Table.Head>
            <Table.Head>Metadata</Table.Head>
            <Table.Head>IP Address</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each data.result.items as entry (entry.id)}
            <Table.Row>
              <Table.Cell class="text-xs whitespace-nowrap text-muted-foreground">
                {formatDateTime(entry.createdAt)}
              </Table.Cell>
              <Table.Cell>
                <div class="text-sm font-medium">{entry.actorName ?? "System"}</div>
                {#if entry.actorEmail}
                  <div class="text-xs text-muted-foreground">{entry.actorEmail}</div>
                {/if}
              </Table.Cell>
              <Table.Cell>
                <Badge variant="outline" class="font-mono text-xs">{entry.action}</Badge>
              </Table.Cell>
              <Table.Cell>
                <div class="text-xs font-medium">{entry.entityType}</div>
                <div class="font-mono text-xs text-muted-foreground">{entry.entityId}</div>
              </Table.Cell>
              <Table.Cell class="max-w-xs truncate font-mono text-xs text-muted-foreground">
                {entry.metadata ? JSON.stringify(entry.metadata) : "—"}
              </Table.Cell>
              <Table.Cell class="font-mono text-xs text-muted-foreground">
                {entry.ipAddress ?? "—"}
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
