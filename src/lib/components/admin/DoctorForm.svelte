<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import ImageUploader from "#lib/components/admin/ImageUploader.svelte";
  import RelationChecklist from "#lib/components/admin/RelationChecklist.svelte";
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

  interface OptionItem {
    id: string;
    name: string;
  }

  interface DoctorData {
    id?: string;
    primaryHospitalId: string | null;
    name: string;
    slug: string;
    designation: string;
    qualifications: string;
    experienceYears: number | null;
    languagesSpoken: string[];
    bioJson: TipTapDoc | null;
    bioHtml: string;
    photoKey: string | null;
    hospitalIds: string[];
    specialtyIds: string[];
    treatmentIds: string[];
    seoTitle: string | null;
    seoDescription: string | null;
    isFeatured: boolean;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    hospitals: OptionItem[];
    specialties: OptionItem[];
    treatments: OptionItem[];
    initial?: Partial<DoctorData>;
    formError?: AdminActionFailure | null;
  }

  let {
    action,
    submitLabel,
    hospitals,
    specialties,
    treatments,
    initial = {},
    formError = null
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  let primaryHospitalId = $state(initial.primaryHospitalId ?? "");
  // svelte-ignore state_referenced_locally
  let name = $state(initial.name ?? "");
  // svelte-ignore state_referenced_locally
  let slug = $state(initial.slug ?? "");
  // svelte-ignore state_referenced_locally
  let slugLocked = $state(Boolean(initial.slug));
  // svelte-ignore state_referenced_locally
  let designation = $state(initial.designation ?? "");
  // svelte-ignore state_referenced_locally
  let qualifications = $state(initial.qualifications ?? "");
  // svelte-ignore state_referenced_locally
  let experienceYears = $state(
    initial.experienceYears != null ? String(initial.experienceYears) : ""
  );
  // svelte-ignore state_referenced_locally
  let languagesText = $state((initial.languagesSpoken ?? ["English"]).join(", "));
  // svelte-ignore state_referenced_locally
  let photoKey = $state<string | null>(initial.photoKey ?? null);
  // svelte-ignore state_referenced_locally
  let hospitalIds = $state<string[]>([...(initial.hospitalIds ?? [])]);
  // svelte-ignore state_referenced_locally
  let specialtyIds = $state<string[]>([...(initial.specialtyIds ?? [])]);
  // svelte-ignore state_referenced_locally
  let treatmentIds = $state<string[]>([...(initial.treatmentIds ?? [])]);
  // svelte-ignore state_referenced_locally
  let isFeatured = $state(initial.isFeatured ?? false);
  // svelte-ignore state_referenced_locally
  let isPublished = $state(initial.isPublished ?? false);
  // svelte-ignore state_referenced_locally
  let seoTitle = $state(initial.seoTitle ?? "");
  // svelte-ignore state_referenced_locally
  let seoDescription = $state(initial.seoDescription ?? "");
  let submitting = $state(false);

  const selectedHospitalLabel = $derived(
    hospitals.find((h) => h.id === primaryHospitalId)?.name ?? "None / Independent"
  );

  const languagesSpokenJson = $derived(
    JSON.stringify(
      languagesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )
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
      <Alert.Title>Could not save doctor</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Doctor Profile</Card.Title>
          <Card.Description>Credentials, experience, and clinical biography.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.name ? true : undefined}>
                <Field.FieldLabel for="doc-name">Full Name</Field.FieldLabel>
                <Input
                  id="doc-name"
                  name="name"
                  value={name}
                  oninput={handleNameInput}
                  placeholder="e.g., Dr. Devi Prasad Shetty"
                  required
                />
                {#if formError?.fieldErrors?.name?.[0]}
                  <Field.FieldError>{formError.fieldErrors.name[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
                <Field.FieldLabel for="doc-slug">URL Slug</Field.FieldLabel>
                <Input
                  id="doc-slug"
                  name="slug"
                  value={slug}
                  oninput={handleSlugInput}
                  placeholder="dr-devi-shetty"
                  required
                />
                {#if formError?.fieldErrors?.slug?.[0]}
                  <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field>
                <Field.FieldLabel for="doc-designation">Designation</Field.FieldLabel>
                <Input
                  id="doc-designation"
                  name="designation"
                  bind:value={designation}
                  placeholder="e.g., Chairman & Senior Cardiac Surgeon"
                />
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel for="doc-exp">Years of Experience</Field.FieldLabel>
                <Input
                  id="doc-exp"
                  name="experienceYears"
                  type="number"
                  min="0"
                  max="80"
                  bind:value={experienceYears}
                />
              </Field.Field>
            </div>

            <Field.Field>
              <Field.FieldLabel for="doc-qual">Qualifications</Field.FieldLabel>
              <Input
                id="doc-qual"
                name="qualifications"
                bind:value={qualifications}
                placeholder="e.g., MBBS, MS, MCh (Cardiothoracic Surgery)"
              />
            </Field.Field>

            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field>
                <Field.FieldLabel>Primary Hospital</Field.FieldLabel>
                <input type="hidden" name="primaryHospitalId" value={primaryHospitalId} />
                <Select.Root type="single" bind:value={primaryHospitalId}>
                  <Select.Trigger class="w-full">{selectedHospitalLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="" label="None / Independent">
                        None / Independent
                      </Select.Item>
                      {#each hospitals as hospital (hospital.id)}
                        <Select.Item value={hospital.id} label={hospital.name}>
                          {hospital.name}
                        </Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel for="doc-lang">Languages Spoken</Field.FieldLabel>
                <Input
                  id="doc-lang"
                  bind:value={languagesText}
                  placeholder="English, Bengali, Hindi"
                />
                <input type="hidden" name="languagesSpoken" value={languagesSpokenJson} />
                <Field.FieldDescription>Comma-separated languages.</Field.FieldDescription>
              </Field.Field>
            </div>

            <Field.Field>
              <Field.FieldLabel>Doctor Biography</Field.FieldLabel>
              <RichTextEditor
                initialJson={initial.bioJson ?? null}
                initialHtml={initial.bioHtml ?? ""}
                placeholder="Summarize clinical achievements, fellowships, procedures performed, and awards..."
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Hospital Affiliations, Specialties & Procedures</Card.Title>
        </Card.Header>
        <Card.Content class="flex flex-col gap-6">
          <RelationChecklist
            name="hospitalIds"
            legend="Affiliated Hospitals"
            options={hospitals.map((h) => ({ id: h.id, label: h.name }))}
            bind:selectedIds={hospitalIds}
            placeholder="Filter hospitals..."
          />

          <RelationChecklist
            name="specialtyIds"
            legend="Clinical Specialties"
            options={specialties.map((s) => ({ id: s.id, label: s.name }))}
            bind:selectedIds={specialtyIds}
            placeholder="Filter specialties..."
          />

          <RelationChecklist
            name="treatmentIds"
            legend="Procedures Performed"
            options={treatments.map((t) => ({ id: t.id, label: t.name }))}
            bind:selectedIds={treatmentIds}
            placeholder="Filter treatments..."
          />
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>SEO Metadata</Card.Title>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel for="doc-seo-title">SEO Title</Field.FieldLabel>
              <Input id="doc-seo-title" name="seoTitle" bind:value={seoTitle} />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="doc-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="doc-seo-desc"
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
                <Field.FieldLabel for="doc-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Visible in public directory.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="doc-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="doc-featured">Featured Specialist</Field.FieldLabel>
                <Field.FieldDescription>Highlight on home & doctors index.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="doc-featured" bind:checked={isFeatured} />
              <input type="hidden" name="isFeatured" value={isFeatured ? "true" : "false"} />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/doctors" as "/")} variant="outline">Cancel</Button>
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
          <Card.Title>Profile Portrait</Card.Title>
        </Card.Header>
        <Card.Content>
          <ImageUploader name="photoKey" folder="doctors" bind:value={photoKey} label="Photo" />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
