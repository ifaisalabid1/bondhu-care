<script lang="ts">
  import { Checkbox } from "#lib/components/ui/checkbox/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";

  interface OptionItem {
    id: string;
    label: string;
    sublabel?: string | null;
  }

  interface Props {
    name: string;
    legend: string;
    options: OptionItem[];
    selectedIds?: string[];
    placeholder?: string;
  }

  let {
    name,
    legend,
    options,
    selectedIds = $bindable<string[]>([]),
    placeholder = "Filter..."
  }: Props = $props();

  let filter = $state("");

  const visibleOptions = $derived(
    options.filter((opt) => {
      const q = filter.trim().toLowerCase();
      if (!q) return true;
      return (
        opt.label.toLowerCase().includes(q) || (opt.sublabel?.toLowerCase().includes(q) ?? false)
      );
    })
  );

  function toggleId(id: string, checked: boolean) {
    if (checked) {
      if (!selectedIds.includes(id)) {
        selectedIds = [...selectedIds, id];
      }
    } else {
      selectedIds = selectedIds.filter((item) => item !== id);
    }
  }
</script>

<Field.FieldSet>
  <Field.FieldLegend>{legend}</Field.FieldLegend>
  <input type="hidden" {name} value={JSON.stringify(selectedIds)} />

  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <Input bind:value={filter} {placeholder} class="max-w-xs" />
      <span class="text-xs text-muted-foreground">{selectedIds.length} selected</span>
    </div>

    <div class="grid max-h-56 gap-2 overflow-y-auto rounded-md border p-3 sm:grid-cols-2">
      {#if visibleOptions.length === 0}
        <p class="col-span-full text-xs text-muted-foreground">No matching items.</p>
      {:else}
        {#each visibleOptions as item (item.id)}
          {@const isChecked = selectedIds.includes(item.id)}
          <Field.Field orientation="horizontal" class="items-center gap-2">
            <Checkbox
              id={`${name}-${item.id}`}
              checked={isChecked}
              onCheckedChange={(state) => toggleId(item.id, Boolean(state))}
            />
            <Field.FieldLabel for={`${name}-${item.id}`} class="cursor-pointer font-normal">
              <span>{item.label}</span>
              {#if item.sublabel}
                <span class="ml-1 text-xs text-muted-foreground">({item.sublabel})</span>
              {/if}
            </Field.FieldLabel>
          </Field.Field>
        {/each}
      {/if}
    </div>
  </div>
</Field.FieldSet>
