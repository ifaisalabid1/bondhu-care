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
  import { FAQ_ENTITY_TYPES } from "#lib/schemas/content.js";
  import type { AdminActionFailure } from "#lib/server/admin-form.js";
  import type { TipTapDoc } from "#lib/server/db/schema/index.js";

  interface TargetOption {
    id: string;
    name: string;
  }

  interface FaqTargets {
    city: TargetOption[];
    specialty: TargetOption[];
    treatment: TargetOption[];
    hospital: TargetOption[];
    doctor: TargetOption[];
  }

  interface FaqData {
    id?: string;
    entityType: (typeof FAQ_ENTITY_TYPES)[number];
    entityId: string | null;
    question: string;
    answerJson: TipTapDoc | null;
    answerHtml: string;
    displayOrder: number;
    isPublished: boolean;
  }

  interface Props {
    action?: string;
    submitLabel: string;
    targets: FaqTargets;
    initial?: Partial<FaqData>;
    formError?: AdminActionFailure | null;
  }

  const ENTITY_LABELS: Record<(typeof FAQ_ENTITY_TYPES)[number], string> = {
    global: "Global (Medical Travel / General)",
    city: "City",
    specialty: "Specialty",
    treatment: "Treatment",
    hospital: "Hospital",
    doctor: "Doctor"
  };

  let { action, submitLabel, targets, initial = {}, formError = null }: Props = $props();

  // svelte-ignore state_referenced_locally
  let entityType = $state<(typeof FAQ_ENTITY_TYPES)[number]>(initial.entityType ?? "global");
  // svelte-ignore state_referenced_locally
  let entityId = $state(initial.entityId ?? "");
  // svelte-ignore state_referenced_locally
  let question = $state(initial.question ?? "");
  // svelte-ignore state_referenced_locally
  let displayOrder = $state(initial.displayOrder != null ? String(initial.displayOrder) : "0");
  // svelte-ignore state_referenced_locally
  let isPublished = $state(initial.isPublished ?? true);
  let submitting = $state(false);

  const availableTargets = $derived(entityType === "global" ? [] : targets[entityType]);

  const selectedTargetLabel = $derived(
    availableTargets.find((item) => item.id === entityId)?.name ?? `Select ${entityType}`
  );

  function handleEntityTypeChange(next: string) {
    const typed = next as (typeof FAQ_ENTITY_TYPES)[number];
    if (typed !== entityType) {
      entityType = typed;
      entityId = typed === "global" ? "" : (targets[typed][0]?.id ?? "");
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
      <Alert.Title>Could not save FAQ</Alert.Title>
      <Alert.Description>{formError.message}</Alert.Description>
    </Alert.Root>
  {/if}

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="flex flex-col gap-6 lg:col-span-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>FAQ Entry</Card.Title>
          <Card.Description>
            Attach FAQs globally or directly to a city, specialty, treatment, hospital, or doctor.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Field.FieldGroup>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field.Field>
                <Field.FieldLabel>Scope</Field.FieldLabel>
                <input type="hidden" name="entityType" value={entityType} />
                <Select.Root
                  type="single"
                  value={entityType}
                  onValueChange={handleEntityTypeChange}
                >
                  <Select.Trigger class="w-full">{ENTITY_LABELS[entityType]}</Select.Trigger>
                  <Select.Content>
                    <Select.Group>
                      {#each FAQ_ENTITY_TYPES as type (type)}
                        <Select.Item value={type} label={ENTITY_LABELS[type]}>
                          {ENTITY_LABELS[type]}
                        </Select.Item>
                      {/each}
                    </Select.Group>
                  </Select.Content>
                </Select.Root>
              </Field.Field>

              {#if entityType !== "global"}
                <Field.Field data-invalid={formError?.fieldErrors?.entityId ? true : undefined}>
                  <Field.FieldLabel>Target Record</Field.FieldLabel>
                  <input type="hidden" name="entityId" value={entityId} />
                  <Select.Root type="single" bind:value={entityId}>
                    <Select.Trigger class="w-full">{selectedTargetLabel}</Select.Trigger>
                    <Select.Content>
                      <Select.Group>
                        {#each availableTargets as item (item.id)}
                          <Select.Item value={item.id} label={item.name}>{item.name}</Select.Item>
                        {/each}
                      </Select.Group>
                    </Select.Content>
                  </Select.Root>
                  {#if formError?.fieldErrors?.entityId?.[0]}
                    <Field.FieldError>{formError.fieldErrors.entityId[0]}</Field.FieldError>
                  {/if}
                </Field.Field>
              {:else}
                <input type="hidden" name="entityId" value="" />
              {/if}
            </div>

            <Field.Field data-invalid={formError?.fieldErrors?.question ? true : undefined}>
              <Field.FieldLabel for="faq-question">Question</Field.FieldLabel>
              <Input
                id="faq-question"
                name="question"
                bind:value={question}
                placeholder="e.g., How long does an Indian medical visa take to process?"
                required
              />
              {#if formError?.fieldErrors?.question?.[0]}
                <Field.FieldError>{formError.fieldErrors.question[0]}</Field.FieldError>
              {/if}
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel>Answer</Field.FieldLabel>
              <RichTextEditor
                jsonName="answerJson"
                htmlName="answerHtml"
                initialJson={initial.answerJson ?? null}
                initialHtml={initial.answerHtml ?? ""}
                placeholder="Write a concise, clear answer for patients..."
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
                <Field.FieldLabel for="faq-published">Published</Field.FieldLabel>
                <Field.FieldDescription>Include on matching public pages.</Field.FieldDescription>
              </Field.FieldContent>
              <Switch id="faq-published" bind:checked={isPublished} />
              <input type="hidden" name="isPublished" value={isPublished ? "true" : "false"} />
            </Field.Field>

            <Field.Field>
              <Field.FieldLabel for="faq-order">Display Order</Field.FieldLabel>
              <Input
                id="faq-order"
                name="displayOrder"
                type="number"
                min="0"
                bind:value={displayOrder}
              />
            </Field.Field>
          </Field.FieldGroup>
        </Card.Content>
        <Card.Footer class="flex justify-between gap-2">
          <Button href={resolve("/admin/faqs" as "/")} variant="outline">Cancel</Button>
          <Button
            type="submit"
            disabled={submitting || (entityType !== "global" && availableTargets.length === 0)}
          >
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
