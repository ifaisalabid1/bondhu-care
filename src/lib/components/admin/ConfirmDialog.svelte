<script lang="ts">
  import * as AlertDialog from "#lib/components/ui/alert-dialog/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";

  interface Props {
    open?: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    pending?: boolean;
    onConfirm: () => void | Promise<void>;
  }

  let {
    open = $bindable(false),
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = true,
    pending = false,
    onConfirm
  }: Props = $props();
</script>

<AlertDialog.Root bind:open>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>{title}</AlertDialog.Title>
      <AlertDialog.Description>{description}</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel disabled={pending}>{cancelLabel}</AlertDialog.Cancel>
      <AlertDialog.Action
        variant={destructive ? "destructive" : "default"}
        disabled={pending}
        onclick={() => {
          void onConfirm();
        }}
      >
        {#if pending}
          <Spinner data-icon="inline-start" />
          Working...
        {:else}
          {confirmLabel}
        {/if}
      </AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
