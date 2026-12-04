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

  interface CityData {
    id?: string;
    name: string;
    slug: string;
    state: string;
    shortDescription: string;
    contentJson: TipTapDoc | null;
    contentHtml: string;
    heroImageKey: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    displayOrder: number;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    initial?: Partial<CityData>;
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
  let stateName = $state(initial.state ?? "");
  // svelte-ignore state_referenced_locally
  let shortDescription = $state(initial.shortDescription ?? "");
  // svelte-ignore state_referenced_locally
  let heroImageKey = $state<string | null>(initial.heroImageKey ?? null);
  // svelte-ignore state_referenced_locally
  let displayOrder = $state(String(initial.displayOrder ?? 0));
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
      <Alert.Title>Could not save city</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>City Overview</Card.Title>
          <Card.Description>Core destination details and URL slug.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.name ? true : undefined}>
                <Field.FieldLabel for="city-name">City Name</Field.FieldLabel>
                <Input
                  id="city-name"
                  name="name"
                  value={name}
                  oninput={handleNameInput}
                  placeholder="e.g., Kolkata"
                  required
                />
                {#if formError?.fieldErrors?.name?.[0]}
                  <Field.FieldError>{formError.fieldErrors.name[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.state ? true : undefined}>
                <Field.FieldLabel for="city-state">State</Field.FieldLabel>
                <Input
                  id="city-state"
                  name="state"
                  bind:value={stateName}
                  placeholder="e.g., West Bengal"
                  required
                />
                {#if formError?.fieldErrors?.state?.[0]}
                  <Field.FieldError>{formError.fieldErrors.state[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
              <Field.FieldLabel for="city-slug">URL Slug</Field.FieldLabel>
              <Input
                id="city-slug"
                name="slug"
                value={slug}
                oninput={handleSlugInput}
                placeholder="kolkata"
                required
              />
              <Field.FieldDescription>Public URL: /cities/{slug || "..."}</Field.FieldDescription>
              {#if formError?.fieldErrors?.slug?.[0]}
                <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="city-short-desc">Short Description</Field.FieldLabel>
              <Textarea
                id="city-short-desc"
                name="shortDescription"
                rows={3}
                bind:value={shortDescription}
                placeholder="Brief summary of medical hubs, connectivity, and patient support..."
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel>Detailed Destination Guide</Field.FieldLabel>
              <RichTextEditor
                initialJson={initial.contentJson ?? null}
                initialHtml={initial.contentHtml ?? ""}
                placeholder="Describe hospitals, airport connectivity, accommodation options, and patient support in this city..."
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>SEO Metadata</Card.Title>
          <Card.Description>Optional overrides for search engine listings.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel for="city-seo-title">SEO Title</Field.FieldLabel>
              <Input
                id="city-seo-title"
                name="seoTitle"
                bind:value={seoTitle}
                placeholder="Best Hospitals & Medical Treatment in ..."
              />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="city-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="city-seo-desc"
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
                <Field.FieldLabel for="city-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Show this city on the public site.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="city-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="city-order">Display Order</Field.FieldLabel>
              <Input
                id="city-order"
                name="displayOrder"
                type="number"
                min="0"
                bind:value={displayOrder}
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/cities" as "/")} variant="outline">Cancel</Button>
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
            folder="cities"
            bind:value={heroImageKey}
            label="City Image"
          />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
