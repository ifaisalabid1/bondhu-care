<script lang="ts">
  import BoldIcon from "@lucide/svelte/icons/bold";
  import Heading2Icon from "@lucide/svelte/icons/heading-2";
  import Heading3Icon from "@lucide/svelte/icons/heading-3";
  import ImagePlusIcon from "@lucide/svelte/icons/image-plus";
  import ItalicIcon from "@lucide/svelte/icons/italic";
  import Link2Icon from "@lucide/svelte/icons/link-2";
  import ListIcon from "@lucide/svelte/icons/list";
  import ListOrderedIcon from "@lucide/svelte/icons/list-ordered";
  import QuoteIcon from "@lucide/svelte/icons/quote";
  import Redo2Icon from "@lucide/svelte/icons/redo-2";
  import Undo2Icon from "@lucide/svelte/icons/undo-2";
  import { Editor, type Content } from "@tiptap/core";
  import Image from "@tiptap/extension-image";
  import { Placeholder } from "@tiptap/extensions";
  import StarterKit from "@tiptap/starter-kit";
  import { onDestroy, onMount } from "svelte";
  import { resolve } from "$app/paths";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Separator } from "#lib/components/ui/separator/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";
  import { toast } from "svelte-sonner";

  interface Props {
    jsonName?: string;
    htmlName?: string;
    initialJson?: TipTapDoc | null;
    initialHtml?: string;
    placeholder?: string;
  }

  let {
    jsonName = "contentJson",
    htmlName = "contentHtml",
    initialJson = null,
    initialHtml = "",
    placeholder = "Write clear, patient-friendly clinical information..."
  }: Props = $props();

  let element = $state<HTMLDivElement | null>(null);
  let imageInput = $state<HTMLInputElement | null>(null);
  let editorState = $state<{ editor: Editor | null }>({ editor: null });
  let htmlValue = $state("");
  let jsonValue = $state("");
  let uploadingImage = $state(false);

  let linkDialogOpen = $state(false);
  let linkUrl = $state("");

  onMount(() => {
    const startContent: Content = (initialJson as Content) || initialHtml || "";

    const instance = new Editor({
      element: element ?? undefined,
      extensions: [
        StarterKit.configure({
          heading: { levels: [2, 3] },
          link: { openOnClick: false, autolink: true }
        }),
        Image.configure({
          HTMLAttributes: {
            class: "rounded-md max-w-full h-auto"
          }
        }),
        Placeholder.configure({
          placeholder
        })
      ],
      content: startContent,
      editorProps: {
        attributes: {
          class:
            "prose prose-sm max-w-none min-h-56 p-4 focus:outline-none [&_p.is-editor-empty:first-child::before]:text-muted-foreground [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_p.is-editor-empty:first-child::before]:float-left [&_p.is-editor-empty:first-child::before]:pointer-events-none [&_p.is-editor-empty:first-child::before]:h-0"
        }
      },
      onCreate: ({ editor }) => {
        editorState = { editor };
        htmlValue = editor.getHTML();
        jsonValue = JSON.stringify(editor.getJSON());
      },
      onTransaction: ({ editor }) => {
        editorState = { editor };
      },
      onUpdate: ({ editor }) => {
        htmlValue = editor.getHTML();
        jsonValue = JSON.stringify(editor.getJSON());
      }
    });

    editorState = { editor: instance };
  });

  onDestroy(() => {
    editorState.editor?.destroy();
  });

  function openLinkModal() {
    const existing = editorState.editor?.getAttributes("link").href as string | undefined;
    linkUrl = existing ?? "https://";
    linkDialogOpen = true;
  }

  function applyLink(event: SubmitEvent) {
    event.preventDefault();
    const editor = editorState.editor;
    if (!editor) return;

    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    }
    linkDialogOpen = false;
  }

  async function handleInlineImageUpload(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const file = target.files?.[0];
    target.value = "";
    const editor = editorState.editor;
    if (!file || !editor) return;

    uploadingImage = true;
    try {
      const presignRes = await fetch(resolve("/admin/media/presign" as "/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: "editor",
          mimeType: file.type,
          sizeBytes: file.size
        })
      });

      if (!presignRes.ok) throw new Error("Failed to prepare image upload");

      const { uploadUrl, publicUrl, r2Key } = (await presignRes.json()) as {
        uploadUrl: string;
        publicUrl: string;
        r2Key: string;
      };

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file
      });
      if (!putRes.ok) throw new Error("Image upload failed");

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

      editor.chain().focus().setImage({ src: publicUrl, alt: file.name }).run();
      toast.success("Image inserted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not insert image");
    } finally {
      uploadingImage = false;
    }
  }
</script>

<div class="overflow-hidden rounded-md border bg-background">
  <input type="hidden" name={jsonName} value={jsonValue} />
  <input type="hidden" name={htmlName} value={htmlValue} />
  <input
    bind:this={imageInput}
    type="file"
    accept="image/jpeg,image/png,image/webp,image/avif"
    class="hidden"
    onchange={handleInlineImageUpload}
  />

  {#if editorState.editor}
    {@const ed = editorState.editor}
    <div class="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("bold") ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <BoldIcon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("italic") ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <ItalicIcon />
      </Button>

      <Separator orientation="vertical" class="mx-1 h-5" />

      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("heading", { level: 2 }) ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
      >
        <Heading2Icon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("heading", { level: 3 }) ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleHeading({ level: 3 }).run()}
        title="Heading 3"
      >
        <Heading3Icon />
      </Button>

      <Separator orientation="vertical" class="mx-1 h-5" />

      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("bulletList") ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleBulletList().run()}
        title="Bullet list"
      >
        <ListIcon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("orderedList") ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleOrderedList().run()}
        title="Numbered list"
      >
        <ListOrderedIcon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("blockquote") ? "secondary" : "ghost"}
        onclick={() => ed.chain().focus().toggleBlockquote().run()}
        title="Blockquote"
      >
        <QuoteIcon />
      </Button>

      <Separator orientation="vertical" class="mx-1 h-5" />

      <Button
        type="button"
        size="icon-sm"
        variant={ed.isActive("link") ? "secondary" : "ghost"}
        onclick={openLinkModal}
        title="Add link"
      >
        <Link2Icon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={uploadingImage}
        onclick={() => imageInput?.click()}
        title="Upload image"
      >
        {#if uploadingImage}
          <Spinner />
        {:else}
          <ImagePlusIcon />
        {/if}
      </Button>

      <Separator orientation="vertical" class="mx-1 h-5" />

      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={!ed.can().undo()}
        onclick={() => ed.chain().focus().undo().run()}
        title="Undo"
      >
        <Undo2Icon />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={!ed.can().redo()}
        onclick={() => ed.chain().focus().redo().run()}
        title="Redo"
      >
        <Redo2Icon />
      </Button>
    </div>
  {/if}

  <div bind:this={element}></div>
</div>

<Dialog.Root bind:open={linkDialogOpen}>
  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>Insert Link</Dialog.Title>
      <Dialog.Description>
        Enter the target URL, or leave empty to remove an existing link.
      </Dialog.Description>
    </Dialog.Header>
    <form onsubmit={applyLink} class="flex flex-col gap-4">
      <Field.FieldGroup>
        <Field.Field>
          <Field.FieldLabel for="editor-link-url">URL</Field.FieldLabel>
          <Input id="editor-link-url" type="url" bind:value={linkUrl} placeholder="https://..." />
        </Field.Field>
      </Field.FieldGroup>
      <Dialog.Footer>
        <Button type="button" variant="outline" onclick={() => (linkDialogOpen = false)}>
          Cancel
        </Button>
        <Button type="submit">Apply Link</Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
