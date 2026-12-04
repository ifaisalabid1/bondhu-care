<script lang="ts">
  import "../../styles/admin.css";
  import AdminSidebar from "#lib/components/admin/AdminSidebar.svelte";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { resolve } from "$app/paths";
  import { Separator } from "#lib/components/ui/separator/index.js";
  import * as Sidebar from "#lib/components/ui/sidebar/index.js";
  import { Toaster } from "#lib/components/ui/sonner/index.js";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<Toaster theme="light" richColors position="top-right" />

{#if data.user}
  <Sidebar.Provider>
    <AdminSidebar user={data.user} />
    <Sidebar.Inset>
      <header class="flex h-14 shrink-0 items-center justify-between border-b px-4">
        <div class="flex items-center gap-2">
          <Sidebar.Trigger />
          <Separator orientation="vertical" class="h-4" />
          <span class="text-sm font-medium text-muted-foreground">Bondhu Care Admin</span>
        </div>
        <div class="flex items-center gap-2">
          <a href={resolve("/admin/security" as "/")} class="inline-flex items-center">
            <Badge variant={data.user.twoFactorEnabled ? "outline" : "secondary"}>
              {data.user.twoFactorEnabled ? "2FA Active" : "Setup 2FA"}
            </Badge>
          </a>
          <Badge variant={data.user.role === "admin" ? "default" : "secondary"}>
            {data.user.role === "admin" ? "Admin" : "Coordinator"}
          </Badge>
        </div>
      </header>
      <main class="flex flex-1 flex-col gap-6 p-4 md:p-6">
        {@render children()}
      </main>
    </Sidebar.Inset>
  </Sidebar.Provider>
{:else}
  <div class="flex min-h-screen items-center justify-center bg-muted/40 p-4">
    {@render children()}
  </div>
{/if}
