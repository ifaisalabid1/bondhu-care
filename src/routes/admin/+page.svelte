<script lang="ts">
  import ArrowRightIcon from "@lucide/svelte/icons/arrow-right";
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import { resolve } from "$app/paths";
  import { INQUIRY_STATUS_META } from "#lib/config/site.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Empty from "#lib/components/ui/empty/index.js";
  import * as Table from "#lib/components/ui/table/index.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const stats = $derived(data.stats);

  const catalogItems = $derived([
    { label: "Hospitals", count: stats.publishedCatalog.hospitals, href: "/admin/hospitals" },
    { label: "Doctors", count: stats.publishedCatalog.doctors, href: "/admin/doctors" },
    { label: "Treatments", count: stats.publishedCatalog.treatments, href: "/admin/treatments" },
    { label: "Specialties", count: stats.publishedCatalog.specialties, href: "/admin/specialties" },
    { label: "Cities", count: stats.publishedCatalog.cities, href: "/admin/cities" },
    { label: "Medical Guides", count: stats.publishedCatalog.articles, href: "/admin/guides" },
    {
      label: "Testimonials",
      count: stats.publishedCatalog.testimonials,
      href: "/admin/testimonials"
    }
  ]);

  function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }
</script>

<svelte:head>
  <title>Dashboard | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Care Operations Overview</h1>
    <p class="text-sm text-muted-foreground">
      Track patient inquiries, case progress, and published directory coverage.
    </p>
  </div>
  <Button href={resolve("/admin/inquiries" as "/")}>
    View all inquiries
    <ArrowRightIcon data-icon="inline-end" />
  </Button>
</div>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <Card.Root>
    <Card.Header>
      <Card.Description>Total Inquiries</Card.Description>
      <Card.Title class="text-3xl">{stats.inquiries.total}</Card.Title>
    </Card.Header>
  </Card.Root>
  <Card.Root>
    <Card.Header>
      <Card.Description>New Leads</Card.Description>
      <Card.Title class="text-3xl">{stats.inquiries.new}</Card.Title>
    </Card.Header>
  </Card.Root>
  <Card.Root>
    <Card.Header>
      <Card.Description>Active Cases</Card.Description>
      <Card.Title class="text-3xl">{stats.inquiries.active}</Card.Title>
    </Card.Header>
  </Card.Root>
  <Card.Root>
    <Card.Header>
      <Card.Description>Completed Cases</Card.Description>
      <Card.Title class="text-3xl">{stats.inquiries.completed}</Card.Title>
    </Card.Header>
  </Card.Root>
</div>

<div class="grid gap-6 lg:grid-cols-3">
  <Card.Root class="lg:col-span-2">
    <Card.Header>
      <Card.Title>Recent Patient Inquiries</Card.Title>
      <Card.Description>
        Latest medical opinion requests submitted on the platform.
      </Card.Description>
    </Card.Header>
    <Card.Content>
      {#if stats.recentInquiries.length === 0}
        <Empty.Root>
          <Empty.Header>
            <Empty.Media variant="icon">
              <InboxIcon />
            </Empty.Media>
            <Empty.Title>No inquiries yet</Empty.Title>
            <Empty.Description>
              Incoming patient medical opinion requests will appear here.
            </Empty.Description>
          </Empty.Header>
        </Empty.Root>
      {:else}
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.Head>Reference</Table.Head>
              <Table.Head>Patient</Table.Head>
              <Table.Head>Origin</Table.Head>
              <Table.Head>Status</Table.Head>
              <Table.Head>Submitted</Table.Head>
              <Table.Head class="text-right">Action</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each stats.recentInquiries as item (item.id)}
              {@const meta = INQUIRY_STATUS_META[item.status]}
              <Table.Row>
                <Table.Cell class="font-mono text-xs font-medium">{item.referenceCode}</Table.Cell>
                <Table.Cell>
                  <div class="font-medium">{item.patientName}</div>
                  <div class="text-xs text-muted-foreground">{item.country}</div>
                </Table.Cell>
                <Table.Cell class="capitalize">{item.patientOrigin}</Table.Cell>
                <Table.Cell>
                  <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                </Table.Cell>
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
                  </Button>
                </Table.Cell>
              </Table.Row>
            {/each}
          </Table.Body>
        </Table.Root>
      {/if}
    </Card.Content>
  </Card.Root>

  <Card.Root>
    <Card.Header>
      <Card.Title>Published Catalog</Card.Title>
      <Card.Description>Live directory entities visible to patients.</Card.Description>
    </Card.Header>
    <Card.Content class="flex flex-col gap-3">
      {#each catalogItems as entry (entry.href)}
        <a
          href={resolve(entry.href as "/")}
          class="flex items-center justify-between rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted/50"
        >
          <span>{entry.label}</span>
          <Badge variant="secondary">{entry.count}</Badge>
        </a>
      {/each}
    </Card.Content>
  </Card.Root>
</div>
