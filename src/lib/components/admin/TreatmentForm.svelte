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
  import { Switch } from "#lib/components/ui/switch/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import type { AdminActionFailure } from "#lib/server/admin-form.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";
  import { toSlug } from "#lib/slugify.js";

  interface SpecialtyOption {
    id: string;
    name: string;
  }

  interface TreatmentData {
    id?: string;
    specialtyId: string;
    name: string;
    slug: string;
    shortDescription: string;
    contentJson: TipTapDoc | null;
    contentHtml: string;
    typicalHospitalStay: string | null;
    typicalRecoveryTime: string | null;
    heroImageKey: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    isFeatured: boolean;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    specialties: SpecialtyOption[];
    initial?: Partial<TreatmentData>;
    formError?: AdminActionFailure | null;
  }

  let { action, submitLabel, specialties, initial = {}, formError = null }: Props = $props();

  // svelte-ignore state_referenced_locally
  let specialtyId = $state(initial.specialtyId ?? specialties[0]?.id ?? "");
  // svelte-ignore state_referenced_locally
  let name = $state(initial.name ?? "");
  // svelte-ignore state_referenced_locally
  let slug = $state(initial.slug ?? "");
  // svelte-ignore state_referenced_locally
  let slugLocked = $state(Boolean(initial.slug));
  // svelte-ignore state_referenced_locally
  let shortDescription = $state(initial.shortDescription ?? "");
  // svelte-ignore state_referenced_locally
  let typicalHospitalStay = $state(initial.typicalHospitalStay ?? "");
  // svelte-ignore state_referenced_locally
  let typicalRecoveryTime = $state(initial.typicalRecoveryTime ?? "");
  // svelte-ignore state_referenced_locally
  let heroImageKey = $state<string | null>(initial.heroImageKey ?? null);
  // svelte-ignore state_referenced_locally
  let isFeatured = $state(initial.isFeatured ?? false);
  // svelte-ignore state_referenced_locally
  let isPublished = $state(initial.isPublished ?? false);
  // svelte-ignore state_referenced_locally
  let seoTitle = $state(initial.seoTitle ?? "");
  // svelte-ignore state_referenced_locally
  let seoDescription = $state(initial.seoDescription ?? "");
  let submitting = $state(false);

  const selectedSpecialtyLabel = $derived(
    specialties.find((s) => s.id === specialtyId)?.name ?? "Select a specialty"
  );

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
      <Alert.Title>Could not save treatment</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Procedure Details</Card.Title>
          <Card.Description>
            Clinical overview, hospital stay, and recovery expectations.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field data-invalid={formError?.fieldErrors?.specialtyId ? true : undefined}>
              <Field.FieldLabel>Specialty</Field.FieldLabel>
              <input type="hidden" name="specialtyId" value={specialtyId} />
              <Select.Root type="single" bind:value={specialtyId}>
                <Select.Trigger class="w-full">{selectedSpecialtyLabel}</Select.Trigger>
                <Select.Content>
                  <Select.Group>
                    {#each specialties as spec (spec.id)}
                      <Select.Item value={spec.id} label={spec.name}>{spec.name}</Select.Item>
                    {/each}
                  </Select.Group>
                </Select.Content>
              </Select.Root>
              {#if formError?.fieldErrors?.specialtyId?.[0]}
                <Field.FieldError>{formError.fieldErrors.specialtyId[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.name ? true : undefined}>
                <Field.FieldLabel for="treat-name">Treatment Name</Field.FieldLabel>
                <Input
                  id="treat-name"
                  name="name"
                  value={name}
                  oninput={handleNameInput}
                  placeholder="e.g., Coronary Artery Bypass Grafting (CABG)"
                  required
                />
                {#if formError?.fieldErrors?.name?.[0]}
                  <Field.FieldError>{formError.fieldErrors.name[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
                <Field.FieldLabel for="treat-slug">URL Slug</Field.FieldLabel>
                <Input
                  id="treat-slug"
                  name="slug"
                  value={slug}
                  oninput={handleSlugInput}
                  placeholder="coronary-artery-bypass-grafting"
                  required
                />
                {#if formError?.fieldErrors?.slug?.[0]}
                  <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field>
                <Field.FieldLabel for="treat-stay">Typical Hospital Stay</Field.FieldLabel>
                <Input
                  id="treat-stay"
                  name="typicalHospitalStay"
                  bind:value={typicalHospitalStay}
                  placeholder="e.g., 5–7 days"
                />
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel for="treat-recovery">Typical Recovery Time</Field.FieldLabel>
                <Input
                  id="treat-recovery"
                  name="typicalRecoveryTime"
                  bind:value={typicalRecoveryTime}
                  placeholder="e.g., 4–6 weeks"
                />
              </Field.Field>
            </div>

            <Field.Field>
              <Field.FieldLabel for="treat-short-desc">Short Description</Field.FieldLabel>
              <Textarea
                id="treat-short-desc"
                name="shortDescription"
                rows={3}
                bind:value={shortDescription}
              />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel>Detailed Patient Guide</Field.FieldLabel>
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
              <Field.FieldLabel for="treat-seo-title">SEO Title</Field.FieldLabel>
              <Input id="treat-seo-title" name="seoTitle" bind:value={seoTitle} />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="treat-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="treat-seo-desc"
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
                <Field.FieldLabel for="treat-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Visible in public directory.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="treat-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="treat-featured">Featured</Field.FieldLabel>
                <Field.FieldDescription>
                  Highlight on home & treatments index.
                </Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="treat-featured" bind:checked={isFeatured} />
              <input type="hidden" name="isFeatured" value={isFeatured ? "true" : "false"} />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/treatments" as "/")} variant="outline">Cancel</Button>
          <Button type="submit" disabled={submitting || specialties.length === 0}>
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
            folder="treatments"
            bind:value={heroImageKey}
            label="Treatment Image"
          />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
