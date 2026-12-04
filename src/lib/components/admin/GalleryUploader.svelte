<script lang="ts">
  import PlusIcon from "@lucide/svelte/icons/plus";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { resolve } from "$app/paths";
  import { Button } from "#lib/components/ui/button/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { mediaUrl } from "#lib/media.js";
  import { toast } from "svelte-sonner";

  interface GalleryItem {
    key: string;
    alt: string;
  }

  interface Props {
    name?: string;
    items?: GalleryItem[];
    folder?: "hospitals";
    maxItems?: number;
  }

  const MAX_BYTES = 8 * 1024 * 1024;
  const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

  let {
    name = "galleryKeys",
    items = $bindable<GalleryItem[]>([]),
    folder = "hospitals",
    maxItems = 20
  }: Props = $props();

  let fileInput = $state<HTMLInputElement | null>(null);
  let uploading = $state(false);

  async function handleFiles(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const files = Array.from(target.files ?? []);
    target.value = "";
    if (files.length === 0) return;

    const remaining = maxItems - items.length;
    if (remaining <= 0) {
      toast.error(`Gallery is limited to ${maxItems} images.`);
      return;
    }

    uploading = true;
    try {
      const added: GalleryItem[] = [];
      for (const file of files.slice(0, remaining)) {
        if (!ALLOWED_MIMES.has(file.type) || file.size <= 0 || file.size > MAX_BYTES) {
          toast.error(`Skipped "${file.name}": invalid type or > 8 MB.`);
          continue;
        }

        const presignRes = await fetch(resolve("/admin/media/presign" as "/"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            folder,
            mimeType: file.type,
            sizeBytes: file.size
          })
        });
        if (!presignRes.ok) throw new Error(`Failed to presign ${file.name}`);

        const { uploadUrl, r2Key } = (await presignRes.json()) as {
          uploadUrl: string;
          r2Key: string;
        };

        const putRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file
        });
        if (!putRes.ok) throw new Error(`Upload failed for ${file.name}`);

        await fetch(resolve("/admin/media/presign" as "/"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            r2Key,
            originalFilename: file.name,
            mimeType: file.type,
            sizeBytes: file.size
          })
        }).catch(() => undefined);

        const defaultAlt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        added.push({ key: r2Key, alt: defaultAlt });
      }

      if (added.length > 0) {
        items = [...items, ...added];
        toast.success(`Added ${added.length} gallery image(s)`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      uploading = false;
    }
  }

  function removeItem(key: string) {
    items = items.filter((item) => item.key !== key);
  }
</script>

<div class="flex flex-col gap-3">
  <input type="hidden" {name} value={JSON.stringify(items)} />
  <input
    bind:this={fileInput}
    type="file"
    multiple
    accept="image/jpeg,image/png,image/webp,image/avif"
    class="hidden"
    onchange={handleFiles}
  />

  <div class="flex items-center justify-between gap-2">
    <span class="text-xs text-muted-foreground">{items.length} / {maxItems} gallery photos</span>
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={uploading || items.length >= maxItems}
      onclick={() => fileInput?.click()}
    >
      {#if uploading}
        <Spinner data-icon="inline-start" />
        Uploading...
      {:else}
        <PlusIcon data-icon="inline-start" />
        Add Gallery Photos
      {/if}
    </Button>
  </div>

  {#if items.length > 0}
    <div class="grid gap-3 sm:grid-cols-2">
      {#each items as item, idx (item.key)}
        {@const thumb = mediaUrl(item.key, { width: 320, fit: "cover" })}
        <div class="flex flex-col gap-2 rounded-md border p-2">
          {#if thumb}
            <img
              src={thumb}
              alt={item.alt || "Hospital photo"}
              class="h-32 w-full rounded object-cover"
            />
          {/if}
          <div class="flex items-center gap-2">
            <Input
              bind:value={items[idx].alt}
              placeholder="Alt text (optional)"
              aria-label="Gallery image alt text"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onclick={() => removeItem(item.key)}
            >
              <Trash2Icon />
            </Button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
