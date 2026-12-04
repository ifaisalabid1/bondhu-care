<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { enhance } from "$app/forms";
  import { resolve } from "$app/paths";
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

  interface OptionItem {
    id: string;
    name: string;
  }

  interface TestimonialData {
    id?: string;
    patientName: string;
    patientCountry: string;
    hospitalId: string | null;
    doctorId: string | null;
    treatmentId: string | null;
    quote: string;
    storyJson: TipTapDoc | null;
    storyHtml: string;
    isFeatured: boolean;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    hospitals: OptionItem[];
    doctors: OptionItem[];
    treatments: OptionItem[];
    initial?: Partial<TestimonialData>;
    formError?: AdminActionFailure | null;
  }

  let {
    action,
    submitLabel,
    hospitals,
    doctors,
    treatments,
    initial = {},
    formError = null
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  let patientName = $state(initial.patientName ?? "");
  // svelte-ignore state_referenced_locally
  let patientCountry = $state(initial.patientCountry ?? "");
  // svelte-ignore state_referenced_locally
  let hospitalId = $state(initial.hospitalId ?? "");
  // svelte-ignore state_referenced_locally
  let doctorId = $state(initial.doctorId ?? "");
  // svelte-ignore state_referenced_locally
  let treatmentId = $state(initial.treatmentId ?? "");
  // svelte-ignore state_referenced_locally
  let quote = $state(initial.quote ?? "");
  // svelte-ignore state_referenced_locally
  let isFeatured = $state(initial.isFeatured ?? false);
  // svelte-ignore state_referenced_locally
  let isPublished = $state(initial.isPublished ?? false);
  let submitting = $state(false);

  const selectedHospitalLabel = $derived(
    hospitals.find((h) => h.id === hospitalId)?.name ?? "None"
  );
  const selectedDoctorLabel = $derived(doctors.find((d) => d.id === doctorId)?.name ?? "None");
  const selectedTreatmentLabel = $derived(
    treatments.find((t) => t.id === treatmentId)?.name ?? "None"
  );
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
      <Alert.Title>Could not save testimonial</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>Patient Story</Card.Title>
          <Card.Description>Verified patient experience linked to care records.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field data-invalid={formError?.fieldErrors?.patientName ? true : undefined}>
                <Field.FieldLabel for="test-name">Patient Name / Initials</Field.FieldLabel>
                <Input
                  id="test-name"
                  name="patientName"
                  bind:value={patientName}
                  placeholder="e.g., Rahima Begum"
                  required
                />
                {#if formError?.fieldErrors?.patientName?.[0]}
                  <Field.FieldError>{formError.fieldErrors.patientName[0]}</Field.FieldError>
                {/if}
              </Field.Field>

              <Field.Field data-invalid={formError?.fieldErrors?.patientCountry ? true : undefined}>
                <Field.FieldLabel for="test-country">Patient Country</Field.FieldLabel>
                <Input
                  id="test-country"
                  name="patientCountry"
                  bind:value={patientCountry}
                  placeholder="e.g., Bangladesh"
                  required
                />
                {#if formError?.fieldErrors?.patientCountry?.[0]}
                  <Field.FieldError>{formError.fieldErrors.patientCountry[0]}</Field.FieldError>
                {/if}
              </Field.Field>
            </div>

            <Field.Field data-invalid={formError?.fieldErrors?.quote ? true : undefined}>
              <Field.FieldLabel for="test-quote">Highlight Quote</Field.FieldLabel>
              <Textarea
                id="test-quote"
                name="quote"
                rows={3}
                bind:value={quote}
                placeholder="Direct quote displayed on cards and hospital/doctor pages..."
                required
              />
              {#if formError?.fieldErrors?.quote?.[0]}
                <Field.FieldError>{formError.fieldErrors.quote[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <div class="grid gap-4 sm:grid-cols-3">
              <Field.Field>
                <Field.FieldLabel>Hospital</Field.FieldLabel>
                <input type="hidden" name="hospitalId" value={hospitalId} />
                <Select.Root type="single" bind:value={hospitalId}>
                  <Select.Trigger class="w-full">{selectedHospitalLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="" label="None">None</Select.Item>
                      {#each hospitals as item (item.id)}
                        <Select.Item value={item.id} label={item.name}>{item.name}</Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel>Doctor</Field.FieldLabel>
                <input type="hidden" name="doctorId" value={doctorId} />
                <Select.Root type="single" bind:value={doctorId}>
                  <Select.Trigger class="w-full">{selectedDoctorLabel}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      <Select.Item value="" label="None">None</Select.Item>
                      {#each doctors as item (item.id)}
                        <Select.Item value={item.id} label={item.name}>{item.name}</Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>

              <Field.Field>
                <Field.FieldLabel>Treatment</Field.FieldLabel>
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
              <Field.FieldLabel>Full Recovery Story (Optional)</Field.FieldLabel>
              <RichTextEditor
                jsonName="storyJson"
                htmlName="storyHtml"
                initialJson={initial.storyJson ?? null}
                initialHtml={initial.storyHtml ?? ""}
                placeholder="Share optional treatment journey and outcome details..."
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
                <Field.FieldLabel for="test-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Show publicly on site.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="test-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field orientation="horizontal">
              <Field.FieldContent>
                <Field.FieldLabel for="test-featured">Featured</Field.FieldLabel>
                <Field.FieldDescription>Highlight on homepage.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="test-featured" bind:checked={isFeatured} />
              <input type="hidden" name="isFeatured" value={isFeatured ? "true" : "false"} />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/testimonials" as "/")} variant="outline">Cancel</Button>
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
    </div>
  </div>
</form>
