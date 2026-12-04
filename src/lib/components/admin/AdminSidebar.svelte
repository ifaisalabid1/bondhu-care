<script lang="ts">
  import Building2Icon from "@lucide/svelte/icons/building-2";
  import ChevronsUpDownIcon from "@lucide/svelte/icons/chevrons-up-down";
  import ExternalLinkIcon from "@lucide/svelte/icons/external-link";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import HeartPulseIcon from "@lucide/svelte/icons/heart-pulse";
  import HelpCircleIcon from "@lucide/svelte/icons/help-circle";
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import KeyRoundIcon from "@lucide/svelte/icons/key-round";
  import LayoutDashboardIcon from "@lucide/svelte/icons/layout-dashboard";
  import LogOutIcon from "@lucide/svelte/icons/log-out";
  import MapPinIcon from "@lucide/svelte/icons/map-pin";
  import MessageSquareQuoteIcon from "@lucide/svelte/icons/message-square-quote";
  import ScrollTextIcon from "@lucide/svelte/icons/scroll-text";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import StethoscopeIcon from "@lucide/svelte/icons/stethoscope";
  import UserCogIcon from "@lucide/svelte/icons/user-cog";
  import type { Component } from "svelte";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { authClient } from "#lib/auth-client.js";
  import * as Avatar from "#lib/components/ui/avatar/index.js";
  import * as DropdownMenu from "#lib/components/ui/dropdown-menu/index.js";
  import * as Sidebar from "#lib/components/ui/sidebar/index.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { toast } from "svelte-sonner";

  interface Props {
    user: {
      name: string;
      email: string;
      role: "admin" | "coordinator";
      twoFactorEnabled: boolean;
    };
  }

  let { user }: Props = $props();
  let signingOut = $state(false);

  type AdminNavPath =
    | "/admin"
    | "/admin/inquiries"
    | "/admin/hospitals"
    | "/admin/doctors"
    | "/admin/treatments"
    | "/admin/specialties"
    | "/admin/cities"
    | "/admin/guides"
    | "/admin/faqs"
    | "/admin/testimonials"
    | "/admin/staff"
    | "/admin/audit-logs"
    | "/admin/security";

  interface NavItem {
    label: string;
    href: AdminNavPath;
    icon: Component;
    adminOnly?: boolean;
  }

  interface NavGroup {
    label: string;
    items: NavItem[];
  }

  const navGroups: NavGroup[] = [
    {
      label: "Operations",
      items: [
        { label: "Dashboard", href: "/admin", icon: LayoutDashboardIcon },
        { label: "Patient Inquiries", href: "/admin/inquiries", icon: InboxIcon }
      ]
    },
    {
      label: "Medical Directory",
      items: [
        { label: "Hospitals", href: "/admin/hospitals", icon: Building2Icon },
        { label: "Doctors", href: "/admin/doctors", icon: StethoscopeIcon },
        { label: "Treatments", href: "/admin/treatments", icon: HeartPulseIcon },
        { label: "Specialties", href: "/admin/specialties", icon: ShieldCheckIcon },
        { label: "Cities", href: "/admin/cities", icon: MapPinIcon }
      ]
    },
    {
      label: "Content & Trust",
      items: [
        { label: "Medical Guides", href: "/admin/guides", icon: FileTextIcon },
        { label: "FAQs", href: "/admin/faqs", icon: HelpCircleIcon },
        { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuoteIcon }
      ]
    },
    {
      label: "Governance",
      items: [
        { label: "Security & 2FA", href: "/admin/security", icon: KeyRoundIcon },
        { label: "Staff Accounts", href: "/admin/staff", icon: UserCogIcon, adminOnly: true },
        { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollTextIcon, adminOnly: true }
      ]
    }
  ];

  function isActiveRoute(href: AdminNavPath): boolean {
    const pathname = page.url.pathname;
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function initials(name: string): string {
    return (
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "BC"
    );
  }

  async function handleSignOut() {
    if (signingOut) return;
    signingOut = true;
    try {
      await authClient.signOut();
      await goto(resolve("/admin/login"), { invalidateAll: true });
    } catch {
      toast.error("Failed to sign out. Please try again.");
      signingOut = false;
    }
  }
</script>

<Sidebar.Root collapsible="icon">
  <Sidebar.Header>
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <Sidebar.MenuButton size="lg">
          {#snippet child({ props })}
            <a href={resolve("/admin" as "/")} {...props}>
              <div
                class="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
              >
                BC
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">Bondhu Care</span>
                <span class="truncate text-xs text-muted-foreground">Care Operations</span>
              </div>
            </a>
          {/snippet}
        </Sidebar.MenuButton>
      </Sidebar.MenuItem>
    </Sidebar.Menu>
  </Sidebar.Header>

  <Sidebar.Content>
    {#each navGroups as group (group.label)}
      {@const visibleItems = group.items.filter((item) => !item.adminOnly || user.role === "admin")}
      {#if visibleItems.length > 0}
        <Sidebar.Group>
          <Sidebar.GroupLabel>{group.label}</Sidebar.GroupLabel>
          <Sidebar.GroupContent>
            <Sidebar.Menu>
              {#each visibleItems as item (item.href)}
                {@const Icon = item.icon}
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton
                    isActive={isActiveRoute(item.href)}
                    tooltipContent={item.label}
                  >
                    {#snippet child({ props })}
                      <a href={resolve(item.href as "/")} {...props}>
                        <Icon />
                        <span>{item.label}</span>
                      </a>
                    {/snippet}
                  </Sidebar.MenuButton>
                </Sidebar.MenuItem>
              {/each}
            </Sidebar.Menu>
          </Sidebar.GroupContent>
        </Sidebar.Group>
      {/if}
    {/each}
  </Sidebar.Content>

  <Sidebar.Footer>
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <Sidebar.MenuButton tooltipContent="Public Website">
          {#snippet child({ props })}
            <a href={resolve("/")} target="_blank" rel="noopener noreferrer" {...props}>
              <ExternalLinkIcon />
              <span>Public Website</span>
            </a>
          {/snippet}
        </Sidebar.MenuButton>
      </Sidebar.MenuItem>
      <Sidebar.MenuItem>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <Sidebar.MenuButton size="lg" {...props}>
                <Avatar.Root class="size-8 rounded-md">
                  <Avatar.Fallback class="rounded-md text-xs font-semibold">
                    {initials(user.name)}
                  </Avatar.Fallback>
                </Avatar.Root>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-medium">{user.name}</span>
                  <span class="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
                <ChevronsUpDownIcon />
              </Sidebar.MenuButton>
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end" side="top" class="w-56">
            <DropdownMenu.Group>
              <DropdownMenu.Label class="flex items-center justify-between gap-2">
                <span class="truncate">{user.name}</span>
                <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                  {user.role}
                </Badge>
              </DropdownMenu.Label>
              <DropdownMenu.Separator />
              <DropdownMenu.Item onclick={() => void goto(resolve("/admin/security" as "/"))}>
                <KeyRoundIcon />
                <span>Authenticator (2FA)</span>
                <Badge variant={user.twoFactorEnabled ? "outline" : "secondary"} class="ml-auto">
                  {user.twoFactorEnabled ? "On" : "Off"}
                </Badge>
              </DropdownMenu.Item>
              <DropdownMenu.Item onclick={handleSignOut} disabled={signingOut}>
                <LogOutIcon />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Sidebar.MenuItem>
    </Sidebar.Menu>
  </Sidebar.Footer>
  <Sidebar.Rail />
</Sidebar.Root>
