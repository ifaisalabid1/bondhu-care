<script lang="ts">
  import ImageIcon from "@lucide/svelte/icons/image";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import UploadIcon from "@lucide/svelte/icons/upload";
  import { resolve } from "$app/paths";
  import { Button } from "#lib/components/ui/button/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { mediaUrl } from "#lib/media.js";
  import { toast } from "svelte-sonner";

  type MediaFolder =
    "cities" | "specialties" | "treatments" | "hospitals" | "doctors" | "articles" | "editor";

  interface Props {
    name?: string;
    value?: string | null;
    folder: MediaFolder;
    label?: string;
    hint?: string;
    onUploaded?: (r2Key: string) => void;
  }

  const MAX_BYTES = 8 * 1024 * 1024;
  const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

  let {
    name = "imageKey",
    value = $bindable<string | null>(null),
    folder,
    label = "Image",
    hint = "JPEG, PNG, WebP, or AVIF up to 8 MB.",
    onUploaded
  }: Props = $props();

  let fileInput = $state<HTMLInputElement | null>(null);
  let uploading = $state(false);
  const previewUrl = $derived(mediaUrl(value, { width: 640, fit: "cover" }));

  async function handleFileChange(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const file = target.files?.[0];
    target.value = "";
    if (!file) return;

    if (!ALLOWED_MIMES.has(file.type)) {
      toast.error("Please select a valid JPG, PNG, WebP, or AVIF image.");
      return;
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      toast.error("Image must be between 1 byte and 8 MB.");
      return;
    }

    uploading = true;
    try {
      const presignRes = await fetch(resolve("/admin/media/presign" as "/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          mimeType: file.type,
          sizeBytes: file.size
        })
      });

      if (!presignRes.ok) {
        const msg = await presignRes.text();
        throw new Error(msg || "Could not prepare upload");
      }

      const { uploadUrl, r2Key } = (await presignRes.json()) as {
        uploadUrl: string;
        r2Key: string;
      };

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file
      });

      if (!putRes.ok) {
        throw new Error("Direct upload to media storage failed");
      }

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

      value = r2Key;
      onUploaded?.(r2Key);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      uploading = false;
    }
  }

  function clearImage() {
    value = null;
  }
</script>

<div class="flex flex-col gap-2">
  <input type="hidden" {name} value={value ?? ""} />
  <input
    bind:this={fileInput}
    type="file"
    accept="image/jpeg,image/png,image/webp,image/avif"
    class="hidden"
    onchange={handleFileChange}
  />

  {#if previewUrl}
    <div class="relative overflow-hidden rounded-md border bg-muted">
      <img src={previewUrl} alt={label} class="max-h-52 w-full object-cover" />
      <div class="flex items-center justify-between gap-2 border-t bg-card px-3 py-2">
        <span class="truncate text-xs text-muted-foreground">{value}</span>
        <div class="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onclick={() => fileInput?.click()}
          >
            {#if uploading}
              <Spinner data-icon="inline-start" />
              Uploading...
            {:else}
              <UploadIcon data-icon="inline-start" />
              Replace
            {/if}
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={uploading} onclick={clearImage}>
            <Trash2Icon data-icon="inline-start" />
            Remove
          </Button>
        </div>
      </div>
    </div>
  {:else}
    <div
      class="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6"
    >
      <ImageIcon class="size-8 text-muted-foreground" />
      <p class="text-center text-xs text-muted-foreground">{hint}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onclick={() => fileInput?.click()}
      >
        {#if uploading}
          <Spinner data-icon="inline-start" />
          Uploading...
        {:else}
          <UploadIcon data-icon="inline-start" />
          Upload {label}
        {/if}
      </Button>
    </div>
  {/if}
</div>
