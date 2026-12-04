<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
  import GalleryUploader from "#lib/components/admin/GalleryUploader.svelte";
  import ImageUploader from "#lib/components/admin/ImageUploader.svelte";
  import RelationChecklist from "#lib/components/admin/RelationChecklist.svelte";
  import RichTextEditor from "#lib/components/admin/RichTextEditor.svelte";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import { Checkbox } from "#lib/components/ui/checkbox/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import * as Select from "#lib/components/ui/select/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { Switch } from "#lib/components/ui/switch/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import { ACCREDITATION_OPTIONS } from "#lib/schemas/catalog.js";
  import type { AdminActionFailure } from "#lib/server/admin-form.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";
  import { toSlug } from "#lib/slugify.js";

  interface CityOption {
    id: string;
    name: string;
    state: string;
  }

  interface SpecialtyOption {
    id: string;
    name: string;
  }

  interface TreatmentOption {
    id: string;
    name: string;
  }

  interface GalleryItem {
    key: string;
    alt: string;
  }

  interface HospitalData {
    id?: string;
    cityId: string;
    name: string;
    slug: string;
    tagline: string;
    contentJson: TipTapDoc | null;
    contentHtml: string;
    address: string;
    pincode: string | null;
    latitude: number | null;
    longitude: number | null;
    establishedYear: number | null;
    bedCount: number | null;
    icuBedCount: number | null;
    accreditations: string[];
    airportDistanceKm: number | null;
    logoKey: string | null;
    heroImageKey: string | null;
    galleryKeys: GalleryItem[];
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
    cities: CityOption[];
    specialties: SpecialtyOption[];
    treatments: TreatmentOption[];
    initial?: Partial<HospitalData>;
    formError?: AdminActionFailure | null;
  }

  let {
    action,
    submitLabel,
    cities,
    specialties,
    treatments,
    initial = {},
    formError = null
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  let cityId = $state(initial.cityId ?? cities[0]?.id ?? "");
  // svelte-ignore state_referenced_locally
  let name = $state(initial.name ?? "");
  // svelte-ignore state_referenced_locally
  let slug = $state(initial.slug ?? "");
  // svelte-ignore state_referenced_locally
  let slugLocked = $state(Boolean(initial.slug));
  // svelte-ignore state_referenced_locally
  let tagline = $state(initial.tagline ?? "");
  // svelte-ignore state_referenced_locally
  let address = $state(initial.address ?? "");
  // svelte-ignore state_referenced_locally
  let pincode = $state(initial.pincode ?? "");
  // svelte-ignore state_referenced_locally
  let latitude = $state(initial.latitude != null ? String(initial.latitude) : "");
  // svelte-ignore state_referenced_locally
  let longitude = $state(initial.longitude != null ? String(initial.longitude) : "");
  // svelte-ignore state_referenced_locally
  let establishedYear = $state(
    initial.establishedYear != null ? String(initial.establishedYear) : ""
  );
  // svelte-ignore state_referenced_locally
  let bedCount = $state(initial.bedCount != null ? String(initial.bedCount) : "");
  // svelte-ignore state_referenced_locally
  let icuBedCount = $state(initial.icuBedCount != null ? String(initial.icuBedCount) : "");
  // svelte-ignore state_referenced_locally
  let airportDistanceKm = $state(
    initial.airportDistanceKm != null ? String(initial.airportDistanceKm) : ""
  );
  // svelte-ignore state_referenced_locally
  let accreditations = $state<string[]>([...(initial.accreditations ?? [])]);
  // svelte-ignore state_referenced_locally
  let logoKey = $state<string | null>(initial.logoKey ?? null);
  // svelte-ignore state_referenced_locally
  let heroImageKey = $state<string | null>(initial.heroImageKey ?? null);
  // svelte-ignore state_referenced_locally
  let galleryKeys = $state<GalleryItem[]>(
    (initial.galleryKeys ?? []).map((item) => ({ key: item.key, alt: item.alt }))
  );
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

  const selectedCityLabel = $derived(cities.find((c) => c.id === cityId)?.name ?? "Select a city");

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

  function toggleAccreditation(option: string, checked: boolean) {
    if (checked) {
      if (!accreditations.includes(option)) accreditations = [...accreditations, option];
    } else {
      accreditations = accreditations.filter((item) => item !== option);
    }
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
      <Alert.Title>Could not save hospital</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Hospital Profile</Card.Title>
          <Card.Description>Core facility facts, address, and clinical narrative.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.cityId ? true : undefined}>
                <Field.FieldLabel>City</Field.FieldLabel>
                <input type="hidden" name="cityId" value={cityId} />
                <Select.Root type="single" bind:value={cityId}>
                  <Select.Trigger class="w-full">{selectedCityLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      {#each cities as city (city.id)}
                        <Select.Item value={city.id} label={city.name}>
                          {city.name}, {city.state}
                        </Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
                {#if formError?.fieldErrors?.cityId?.[0]}
                  <Field.FieldError>{formError.fieldErrors.cityId[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.slug ? true : undefined}>
                <Field.FieldLabel for="hosp-slug">URL Slug</Field.FieldLabel>
                <Input
                  id="hosp-slug"
                  name="slug"
                  value={slug}
                  oninput={handleSlugInput}
                  placeholder="apollo-multispecialty-kolkata"
                  required
                />
                {#if formError?.fieldErrors?.slug?.[0]}
                  <Field.FieldError>{formError.fieldErrors.slug[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <Field.Field data-invalid={formError?.fieldErrors?.name ? true : undefined}>
              <Field.FieldLabel for="hosp-name">Hospital Name</Field.FieldLabel>
              <Input
                id="hosp-name"
                name="name"
                value={name}
                oninput={handleNameInput}
                placeholder="e.g., Apollo Multispecialty Hospitals, Kolkata"
                required
              />
              {#if formError?.fieldErrors?.name?.[0]}
                <Field.FieldError>{formError.fieldErrors.name[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="hosp-tagline">Tagline</Field.FieldLabel>
              <Input
                id="hosp-tagline"
                name="tagline"
                bind:value={tagline}
                placeholder="JCI & NABH accredited tertiary care center..."
              />
            </Field.Field>

            <div class="grid gap-4 sm:grid-cols-3">
              <Field.Field class="sm:col-span-2">
                <Field.FieldLabel for="hosp-address">Street Address</Field.FieldLabel>
                <Input id="hosp-address" name="address" bind:value={address} />
              </Field.Field>
              <Field.Field>
                <Field.FieldLabel for="hosp-pincode">Pincode</Field.FieldLabel>
                <Input id="hosp-pincode" name="pincode" bind:value={pincode} />
              </Field.Field>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <Field.Field>
                <Field.FieldLabel for="hosp-year">Established Year</Field.FieldLabel>
                <Input
                  id="hosp-year"
                  name="establishedYear"
                  type="number"
                  bind:value={establishedYear}
                />
              </Field.Field>
              <Field.Field>
                <Field.FieldLabel for="hosp-beds">Total Beds</Field.FieldLabel>
                <Input id="hosp-beds" name="bedCount" type="number" min="1" bind:value={bedCount} />
              </Field.Field>
              <Field.Field>
                <Field.FieldLabel for="hosp-icu">ICU Beds</Field.FieldLabel>
                <Input
                  id="hosp-icu"
                  name="icuBedCount"
                  type="number"
                  min="0"
                  bind:value={icuBedCount}
                />
              </Field.Field>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <Field.Field>
                <Field.FieldLabel for="hosp-airport">Airport Distance (km)</Field.FieldLabel>
                <Input
                  id="hosp-airport"
                  name="airportDistanceKm"
                  type="number"
                  min="0"
                  bind:value={airportDistanceKm}
                />
              </Field.Field>
              <Field.Field>
                <Field.FieldLabel for="hosp-lat">Latitude</Field.FieldLabel>
                <Input
                  id="hosp-lat"
                  name="latitude"
                  type="number"
                  step="any"
                  bind:value={latitude}
                />
              </Field.Field>
              <Field.Field>
                <Field.FieldLabel for="hosp-lng">Longitude</Field.FieldLabel>
                <Input
                  id="hosp-lng"
                  name="longitude"
                  type="number"
                  step="any"
                  bind:value={longitude}
                />
              </Field.Field>
            </div>

            <Field.FieldSet>
              <Field.FieldLegend>Accreditations</Field.FieldLegend>
              <input type="hidden" name="accreditations" value={JSON.stringify(accreditations)} />
              <div class="flex flex-wrap gap-4">
                {#each ACCREDITATION_OPTIONS as option (option)}
                  <Field.Field orientation="horizontal" class="w-auto items-center gap-2">
                    <Checkbox
                      id={`acc-${option}`}
                      checked={accreditations.includes(option)}
                      onCheckedChange={(checked) => toggleAccreditation(option, Boolean(checked))}
                    />
                    <Field.FieldLabel for={`acc-${option}`} class="cursor-pointer font-normal">
                      {option}
                    </Field.FieldLabel>
                  </Field.Field>
                {/each}
              </div>
            </Field.FieldSet>

            <Field.Field>
              <Field.FieldLabel>Hospital Overview & Facilities</Field.FieldLabel>
              <RichTextEditor
                initialJson={initial.contentJson ?? null}
                initialHtml={initial.contentHtml ?? ""}
                placeholder="Describe clinical departments, international patient desk, language support, and infrastructure..."
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Specialties & Treatments</Card.Title>
          <Card.Description>Map clinical departments and procedures offered here.</Card.Description>
        </Card.Header>
        <Card.Content class="flex flex-col gap-6">
          <RelationChecklist
            name="specialtyIds"
            legend="Clinical Specialties"
            options={specialties.map((s) => ({ id: s.id, label: s.name }))}
            bind:selectedIds={specialtyIds}
            placeholder="Filter specialties..."
          />

          <RelationChecklist
            name="treatmentIds"
            legend="Available Treatments"
            options={treatments.map((t) => ({ id: t.id, label: t.name }))}
            bind:selectedIds={treatmentIds}
            placeholder="Filter treatments..."
          />
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Photo Gallery</Card.Title>
          <Card.Description>Upload hospital campus, room, and equipment photos.</Card.Description>
        </Card.Header>
        <Card.Content>
          <GalleryUploader bind:items={galleryKeys} />
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>SEO Metadata</Card.Title>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <Field.Field>
              <Field.FieldLabel for="hosp-seo-title">SEO Title</Field.FieldLabel>
              <Input id="hosp-seo-title" name="seoTitle" bind:value={seoTitle} />
            </Field.Field>
            <Field.Field>
              <Field.FieldLabel for="hosp-seo-desc">SEO Description</Field.FieldLabel>
              <Textarea
                id="hosp-seo-desc"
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
                <Field.FieldLabel for="hosp-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Visible in public directory.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="hosp-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="hosp-featured">Featured Partner</Field.FieldLabel>
                <Field.FieldDescription>
                  Highlight on home & hospital listings.
                </Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="hosp-featured" bind:checked={isFeatured} />
              <input type="hidden" name="isFeatured" value={isFeatured ? "true" : "false"} />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/hospitals" as "/")} variant="outline">Cancel</Button>
          <Button type="submit" disabled={submitting || cities.length === 0}>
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
            folder="hospitals"
            bind:value={heroImageKey}
            label="Hero Banner"
          />
        </Card.Content>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Hospital Logo</Card.Title>
        </Card.Header>
        <Card.Content>
          <ImageUploader name="logoKey" folder="hospitals" bind:value={logoKey} label="Logo" />
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</form>
