<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import ImageUploader from "#lib/components/admin/ImageUploader.svelte";
  import RichTextEditor from "#lib/components/admin/RichTextEditor.svelte";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { Switch } from "#lib/components/ui/switch/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import type { AdminActionFailure } from "#lib/server/admin-form.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";
  import { toSlug } from "#lib/slugify.js";

  interface SpecialtyData {
    id?: string;
    name: string;
    slug: string;
    shortDescription: string;
    contentJson: TipTapDoc | null;
    contentHtml: string;
    iconName: string | null;
    heroImageKey: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    displayOrder: number;
    isFeatured: boolean;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    initial?: Partial<SpecialtyData>;
    formError?: AdminActionFailure | null;
  }

  let { action, submitLabel, initial = {}, formError = null }: Props = $props();

  // svelte-ignore state_referenced_locally
  let name = $state(initial.name ?? "");
  // svelte-ignore state_referenced_locally
  let slug = $state(initial.slug ?? "");
  // svelte-ignore state_referenced_locally
  let slugLocked = $state(Boolean(initial.slug));
  // svelte-ignore state_referenced_locally
  let shortDescription = $state(initial.shortDescription ?? "");
  // svelte-ignore state_referenced_locally
  let iconName = $state(initial.iconName ?? "");
  // svelte-ignore state_referenced_locally
  let heroImageKey = $state<string | null>(initial.heroImageKey ?? null);
  // svelte-ignore state_referenced_locally
  let displayOrder = $state(String(initial.displayOrder ?? 0));
  // svelte-ignore state_referenced_locally
  let isFeatured = $state(initial.isFeatured ?? false);
  // svelte-ignore state_referenced_locally
  let isPublished = $state(initial.isPublished ?? false);
  // svelte-ignore state_referenced_locally
  let seoTitle = $state(initial.seoTitle ?? "");
  // svelte-ignore state_referenced_locally
  let seoDescription = $state(initial.seoDescription ?? "");
  let submitting = $state(false);

  function handleNameInput(event: Event) {
    name = (event.currentTarget as HTMLInputElement).value;
    if (!slugLocked) {
      slug = toSlug(name);
    }
  }

  function handleSlugInput(event: Event) {
    slug = (event.currentTarget as HTMLInputElement).value;
    slugLocked = slug.trim().length > 0;
  }
</script>

<form
  method="POST"
  {action}
  use:enhance={() => {
    submitting = true;
    return async ({ update }) => {
      try {
        await update();
      } finally {
        submitting = false;
      }
    };
  }}
  class="flex flex-col gap-6"
>
  {#if formError?.message}
    <Alert.Root variant="destructive">
      <AlertCircleIcon />
      <Alert.Title>Could not save specialty</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Specialty Details</Card.Title>
          <Card.Description>
            Medical specialty title, icon hint, and patient overview.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.name ? true : undefined}>
                <Field.FieldLabel for="spec-name">Specialty Name</Field.FieldLabel>
                <Input
                  id="spec-name"
                  name="name"
                  value={name}
                  oninput={handleNameInput}
                  placeholder="e.g., Cardiac Surgery"
                  required
                />
                {#if formError?.fieldErrors?.name?.[0]}
                  <Field.FieldError>{formError.fieldErrors.name[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
                <Field.FieldLabel for="spec-slug">URL Slug</Field.FieldLabel>
                <Input
                  id="spec-slug"
                  name="slug"
                  value={slug}
                  oninput={handleSlugInput}
                  placeholder="cardiac-surgery"
                  required
                />
                {#if formError?.fieldErrors?.slug?.[0]}
                  <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <Field.Field>
              <Field.FieldLabel for="spec-icon">Icon Name (optional)</Field.FieldLabel>
              <Input
                id="spec-icon"
                name="iconName"
                bind:value={iconName}
                placeholder="e.g., heart-pulse, brain, bone"
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="spec-short-desc">Short Description</Field.FieldLabel>
              <Textarea
                id="spec-short-desc"
                name="shortDescription"
                rows={3}
                bind:value={shortDescription}
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel>Clinical Overview</Field.FieldLabel>
              <RichTextEditor
                initialJson={initial.contentJson ?? null}
                initialHtml={initial.contentHtml ?? ""}
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>SEO Metadata</Card.Title>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel for="spec-seo-title">SEO Title</Field.FieldLabel>
              <Input id="spec-seo-title" name="seoTitle" bind:value={seoTitle} />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="spec-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="spec-seo-desc"
                name="seoDescription"
                rows={2}
                bind:value={seoDescription}
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
      </Card.Root>
    </div>

    <div class="flex flex-col gap-6">
      <Card.Root>
        <Card.Header>
          <Card.Title>Publishing</Card.Title>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="spec-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Visible in public directory.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="spec-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="spec-featured">Featured on Home</Field.FieldLabel>
                <Field.FieldDescription>Highlight in core specialties grid.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="spec-featured" bind:checked={isFeatured} />
              <input type="hidden" name="isFeatured" value={isFeatured ? "true" : "false"} />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="spec-order">Display Order</Field.FieldLabel>
              <Input
                id="spec-order"
                name="displayOrder"
                type="number"
                min="0"
                bind:value={displayOrder}
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/specialties" as "/")} variant="outline">Cancel</Button>
          <Button type="submit" disabled={submitting}>
            {#if submitting}
              <Spinner data-icon="inline-start" />
              Saving...
            {:else}
              {submitLabel}
            {/if}
          </Button>
        </Card.Footer>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Hero Image</Card.Title>
        </Card.Header>
        <Card.Content>
          <ImageUploader
            name="heroImageKey"
            folder="specialties"
            bind:value={heroImageKey}
            label="Specialty Image"
          />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
