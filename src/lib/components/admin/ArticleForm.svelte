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
  import * as Select from "#lib/components/ui/select/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import { ARTICLE_STATUSES } from "#lib/schemas/content.js";
  import type { AdminActionFailure } from "#lib/server/admin-form.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";
  import { toSlug } from "#lib/slugify.js";

  interface OptionItem {
    id: string;
    name: string;
  }

  interface ArticleData {
    id?: string;
    specialtyId: string | null;
    treatmentId: string | null;
    title: string;
    slug: string;
    excerpt: string;
    contentJson: TipTapDoc | null;
    contentHtml: string;
    coverImageKey: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    status: (typeof ARTICLE_STATUSES)[number];
  }

  interface Props {
    action?: string;
    submitLabel: string;
    specialties: OptionItem[];
    treatments: OptionItem[];
    initial?: Partial<ArticleData>;
    formError?: AdminActionFailure | null;
  }

  let {
    action,
    submitLabel,
    specialties,
    treatments,
    initial = {},
    formError = null
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  let title = $state(initial.title ?? "");
  // svelte-ignore state_referenced_locally
  let slug = $state(initial.slug ?? "");
  // svelte-ignore state_referenced_locally
  let slugLocked = $state(Boolean(initial.slug));
  // svelte-ignore state_referenced_locally
  let excerpt = $state(initial.excerpt ?? "");
  // svelte-ignore state_referenced_locally
  let specialtyId = $state(initial.specialtyId ?? "");
  // svelte-ignore state_referenced_locally
  let treatmentId = $state(initial.treatmentId ?? "");
  // svelte-ignore state_referenced_locally
  let coverImageKey = $state<string | null>(initial.coverImageKey ?? null);
  // svelte-ignore state_referenced_locally
  let status = $state<(typeof ARTICLE_STATUSES)[number]>(initial.status ?? "draft");
  // svelte-ignore state_referenced_locally
  let seoTitle = $state(initial.seoTitle ?? "");
  // svelte-ignore state_referenced_locally
  let seoDescription = $state(initial.seoDescription ?? "");
  let submitting = $state(false);

  const selectedSpecialtyLabel = $derived(
    specialties.find((s) => s.id === specialtyId)?.name ?? "None"
  );
  const selectedTreatmentLabel = $derived(
    treatments.find((t) => t.id === treatmentId)?.name ?? "None"
  );

  function handleTitleInput(event: Event) {
    title = (event.currentTarget as HTMLInputElement).value;
    if (!slugLocked) {
      slug = toSlug(title);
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
      <Alert.Title>Could not save medical guide</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Guide Content</Card.Title>
          <Card.Description>
            Author patient guides on treatment prep, visa steps, and recovery.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field data-invalid={formError?.fieldErrors?.title ? true : undefined}>
              <Field.FieldLabel for="guide-title">Title</Field.FieldLabel>
              <Input
                id="guide-title"
                name="title"
                value={title}
                oninput={handleTitleInput}
                placeholder="e.g., Heart Bypass Surgery in India: Timeline & Hospital Guide"
                required
              />
              {#if formError?.fieldErrors?.title?.[0]}
                <Field.FieldError>{formError.fieldErrors.title[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
              <Field.FieldLabel for="guide-slug">URL Slug</Field.FieldLabel>
              <Input
                id="guide-slug"
                name="slug"
                value={slug}
                oninput={handleSlugInput}
                placeholder="heart-bypass-surgery-india-guide"
                required
              />
              {#if formError?.fieldErrors?.slug?.[0]}
                <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="guide-excerpt">Summary Excerpt</Field.FieldLabel>
              <Textarea
                id="guide-excerpt"
                name="excerpt"
                rows={3}
                bind:value={excerpt}
                placeholder="Short summary displayed on the guides index and social cards."
              />
            </Field.Field>

            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field>
                <Field.FieldLabel>Related Specialty</Field.FieldLabel>
                <input type="hidden" name="specialtyId" value={specialtyId} />
                <Select.Root type="single" bind:value={specialtyId}>
                  <Select.Trigger class="w-full">{selectedSpecialtyLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="" label="None">None</Select.Item>
                      {#each specialties as item (item.id)}
                        <Select.Item value={item.id} label={item.name}>{item.name}</Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel>Related Treatment</Field.FieldLabel>
                <input type="hidden" name="treatmentId" value={treatmentId} />
                <Select.Root type="single" bind:value={treatmentId}>
                  <Select.Trigger class="w-full">{selectedTreatmentLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="" label="None">None</Select.Item>
                      {#each treatments as item (item.id)}
                        <Select.Item value={item.id} label={item.name}>{item.name}</Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>
            </div>

            <Field.Field>
              <Field.FieldLabel>Article Body</Field.FieldLabel>
              <RichTextEditor
                initialJson={initial.contentJson ?? null}
                initialHtml={initial.contentHtml ?? ""}
                placeholder="Write step-by-step medical guidance for patients and families..."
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
              <Field.FieldLabel for="guide-seo-title">SEO Title</Field.FieldLabel>
              <Input id="guide-seo-title" name="seoTitle" bind:value={seoTitle} />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="guide-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="guide-seo-desc"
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
            <Field.Field>
              <Field.FieldLabel>Status</Field.FieldLabel>
              <input type="hidden" name="status" value={status} />
              <Select.Root type="single" bind:value={status}>
                <Select.Trigger class="w-full capitalize">{status}</Select.Trigger>
                <Select.Content>
                  <Select.Group>
                    {#each ARTICLE_STATUSES as option (option)}
                      <Select.Item value={option} label={option} class="capitalize">
                        {option}
                      </Select.Item>
                    {/each}
                  </Select.Group>
                </Select.Content>
              </Select.Root>
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/guides" as "/")} variant="outline">Cancel</Button>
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
          <Card.Title>Cover Image</Card.Title>
        </Card.Header>
        <Card.Content>
          <ImageUploader
            name="coverImageKey"
            folder="articles"
            bind:value={coverImageKey}
            label="Cover Photo"
          />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
