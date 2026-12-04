<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
  import CopyIcon from "@lucide/svelte/icons/copy";
  import DownloadIcon from "@lucide/svelte/icons/download";
  import KeyRoundIcon from "@lucide/svelte/icons/key-round";
  import RefreshCwIcon from "@lucide/svelte/icons/refresh-cw";
  import ShieldAlertIcon from "@lucide/svelte/icons/shield-alert";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { invalidateAll } from "$app/navigation";
  import QRCode from "qrcode";
  import { authClient } from "#lib/auth-client.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { totpCodeInputSchema } from "#lib/schemas/staff.js";
  import type { PageProps } from "./$types";
  import { toast } from "svelte-sonner";

  let { data }: PageProps = $props();

  let setupPassword = $state("");
  let startingSetup = $state(false);
  let setupError = $state<string | null>(null);

  let pendingSetup = $state<{
    totpURI: string;
    qrDataUrl: string;
    manualKey: string;
    backupCodes: string[];
  } | null>(null);

  let verifyCode = $state("");
  let verifying = $state(false);
  let verifyError = $state<string | null>(null);

  let freshBackupCodes = $state<string[] | null>(null);
  let regenPassword = $state("");
  let regenerating = $state(false);
  let regenError = $state<string | null>(null);

  let disableDialogOpen = $state(false);
  let disablePassword = $state("");
  let disabling = $state(false);
  let disableError = $state<string | null>(null);

  function extractManualSecret(totpURI: string): string {
    try {
      return new URL(totpURI).searchParams.get("secret") ?? totpURI;
    } catch {
      return totpURI;
    }
  }

  async function startEnrollment(event: SubmitEvent) {
    event.preventDefault();
    setupError = null;
    if (!setupPassword) {
      setupError = "Enter your current password to begin authenticator setup.";
      return;
    }

    startingSetup = true;
    try {
      const result = await authClient.twoFactor.enable({
        password: setupPassword,
        issuer: "Bondhu Care"
      });

      if (result.error || !result.data || !("totpURI" in result.data)) {
        setupError = result.error?.message || "Unable to initialize authenticator setup.";
        return;
      }

      const totpURI = result.data.totpURI;
      const qrDataUrl = await QRCode.toDataURL(totpURI, {
        width: 220,
        margin: 1
      });

      pendingSetup = {
        totpURI,
        qrDataUrl,
        manualKey: extractManualSecret(totpURI),
        backupCodes: result.data.backupCodes ?? []
      };
      freshBackupCodes = null;
      setupPassword = "";
      verifyCode = "";
      verifyError = null;
    } catch {
      setupError = "Unable to generate QR code right now. Please try again.";
    } finally {
      startingSetup = false;
    }
  }

  async function confirmEnrollment(event: SubmitEvent) {
    event.preventDefault();
    verifyError = null;

    const parsed = totpCodeInputSchema.safeParse({ code: verifyCode });
    if (!parsed.success) {
      verifyError =
        parsed.error.flatten().fieldErrors.code?.[0] ?? "Enter the 6-digit authenticator code.";
      return;
    }

    verifying = true;
    try {
      const result = await authClient.twoFactor.verifyTotp({
        code: parsed.data.code
      });

      if (result.error) {
        verifyError =
          result.error.message || "Code did not match. Check your device clock and try again.";
        return;
      }

      if (pendingSetup?.backupCodes.length) {
        freshBackupCodes = pendingSetup.backupCodes;
      }
      pendingSetup = null;
      verifyCode = "";
      toast.success("Authenticator app activated for your account");
      await invalidateAll();
    } catch {
      verifyError = "Verification failed. Please try again.";
    } finally {
      verifying = false;
    }
  }

  async function regenerateBackupCodes(event: SubmitEvent) {
    event.preventDefault();
    regenError = null;
    if (!regenPassword) {
      regenError = "Enter your current password to regenerate backup codes.";
      return;
    }

    regenerating = true;
    try {
      const result = await authClient.twoFactor.generateBackupCodes({
        password: regenPassword
      });

      if (result.error || !result.data?.backupCodes) {
        regenError = result.error?.message || "Unable to generate new backup codes.";
        return;
      }

      freshBackupCodes = result.data.backupCodes;
      regenPassword = "";
      toast.success("Generated fresh backup codes (previous codes invalidated)");
    } catch {
      regenError = "Unable to generate backup codes right now.";
    } finally {
      regenerating = false;
    }
  }

  async function disableAuthenticator(event: SubmitEvent) {
    event.preventDefault();
    disableError = null;
    if (!disablePassword) {
      disableError = "Enter your password to confirm disabling 2FA.";
      return;
    }

    disabling = true;
    try {
      const result = await authClient.twoFactor.disable({
        password: disablePassword
      });

      if (result.error) {
        disableError = result.error.message || "Failed to disable authenticator.";
        return;
      }

      disableDialogOpen = false;
      disablePassword = "";
      pendingSetup = null;
      freshBackupCodes = null;
      toast.success("Two-factor authentication has been disabled");
      await invalidateAll();
    } catch {
      disableError = "Unable to disable authenticator right now.";
    } finally {
      disabling = false;
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard`);
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}`);
    }
  }

  function downloadBackupCodes(codes: string[]) {
    const content = [
      "Bondhu Care Admin — Two-Factor Recovery Codes",
      `Account: ${data.user?.email ?? "staff"}`,
      "",
      ...codes,
      "",
      "Store these single-use recovery codes securely offline."
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bondhu-care-backup-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
  }
</script>

<svelte:head>
  <title>Security &amp; 2FA | Bondhu Care Admin</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 class="text-2xl font-semibold tracking-tight">Security &amp; Authenticator (2FA)</h1>
    <p class="text-sm text-muted-foreground">
      Protect your Bondhu Care portal account with a time-based authenticator app (Google
      Authenticator, 1Password, Bitwarden, or Authy).
    </p>
  </div>
  <Badge variant={data.twoFactorEnabled ? "default" : "secondary"}>
    {data.twoFactorEnabled ? "Authenticator Active" : "Not Enabled"}
  </Badge>
</div>

{#if freshBackupCodes && freshBackupCodes.length > 0}
  <Alert.Root>
    <KeyRoundIcon />
    <Alert.Title>Save your single-use backup recovery codes</Alert.Title>
    <Alert.Description class="mt-2 space-y-3">
      <p>
        If you lose access to your authenticator phone, each code below can recover your sign-in
        once. They will not be shown again once dismissed.
      </p>
      <div
        class="grid grid-cols-2 gap-2 rounded-md border bg-background p-3 font-mono text-xs sm:grid-cols-5"
      >
        {#each freshBackupCodes as code (code)}
          <span class="rounded bg-muted px-2 py-1 text-center">{code}</span>
        {/each}
      </div>
      <div class="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onclick={() => void copyText(freshBackupCodes?.join("\n") ?? "", "Backup codes")}
        >
          <CopyIcon data-icon="inline-start" />
          Copy all
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onclick={() => freshBackupCodes && downloadBackupCodes(freshBackupCodes)}
        >
          <DownloadIcon data-icon="inline-start" />
          Download .txt
        </Button>
        <Button type="button" variant="ghost" size="sm" onclick={() => (freshBackupCodes = null)}>
          I saved these codes
        </Button>
      </div>
    </Alert.Description>
  </Alert.Root>
{/if}

{#if data.twoFactorEnabled}
  <div class="grid gap-6 lg:grid-cols-2">
    <Card.Root>
      <Card.Header>
        <Card.Title class="flex items-center gap-2">
          <CheckCircle2Icon class="size-5 text-emerald-600" />
          Authenticator App Active
        </Card.Title>
        <Card.Description>
          Your account requires a 6-digit authenticator code (or recovery code) when signing in on
          untrusted devices.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <p class="text-sm text-muted-foreground">
          Signed in as <span class="font-medium text-foreground">{data.user?.email}</span>.
        </p>
      </Card.Content>
      <Card.Footer>
        <Button
          type="button"
          variant="destructive"
          onclick={() => {
            disableError = null;
            disablePassword = "";
            disableDialogOpen = true;
          }}
        >
          <ShieldAlertIcon data-icon="inline-start" />
          Disable Authenticator
        </Button>
      </Card.Footer>
    </Card.Root>

    <Card.Root>
      <Card.Header>
        <Card.Title>Regenerate Recovery Codes</Card.Title>
        <Card.Description>
          Generate a fresh set of backup codes if you misplaced previous ones. Any unused older
          codes will stop working immediately.
        </Card.Description>
      </Card.Header>
      <form onsubmit={regenerateBackupCodes}>
        <Card.Content class="flex flex-col gap-4">
          {#if regenError}
            <Alert.Root variant="destructive">
              <AlertCircleIcon />
              <Alert.Description>{regenError}</Alert.Description>
            </Alert.Root>
          {/if}

          <Field.Field>
            <Field.FieldLabel for="regen-password">Confirm Current Password</Field.FieldLabel>
            <Input
              id="regen-password"
              type="password"
              autocomplete="current-password"
              bind:value={regenPassword}
              required
            />
          </Field.Field>
        </Card.Content>
        <Card.Footer class="mt-4">
          <Button type="submit" variant="outline" disabled={regenerating}>
            {#if regenerating}
              <Spinner data-icon="inline-start" />
              Generating...
            {:else}
              <RefreshCwIcon data-icon="inline-start" />
              Generate New Backup Codes
            {/if}
          </Button>
        </Card.Footer>
      </form>
    </Card.Root>
  </div>
{:else if pendingSetup}
  <div class="grid gap-6 lg:grid-cols-2">
    <Card.Root>
      <Card.Header>
        <Card.Title>1. Scan QR Code</Card.Title>
        <Card.Description>
          Scan this QR code with your authenticator app, or copy the setup key manually.
        </Card.Description>
      </Card.Header>
      <Card.Content class="flex flex-col items-center gap-4 sm:items-start">
        <div class="rounded-lg border bg-white p-3">
          <img
            src={pendingSetup.qrDataUrl}
            alt="TOTP authenticator setup QR code"
            class="size-52"
          />
        </div>

        <div class="w-full space-y-2">
          <p class="text-xs font-medium text-muted-foreground">Manual setup key</p>
          <div class="flex items-center gap-2">
            <code class="flex-1 rounded border bg-muted px-3 py-2 font-mono text-xs break-all">
              {pendingSetup.manualKey}
            </code>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onclick={() => void copyText(pendingSetup?.manualKey ?? "", "Setup key")}
            >
              <CopyIcon data-icon="inline-start" />
              Copy
            </Button>
          </div>
        </div>
      </Card.Content>
    </Card.Root>

    <Card.Root>
      <Card.Header>
        <Card.Title>2. Verify 6-Digit Code</Card.Title>
        <Card.Description>
          Enter the current 6-digit code generated by your authenticator app to finish activation.
        </Card.Description>
      </Card.Header>
      <form onsubmit={confirmEnrollment}>
        <Card.Content class="flex flex-col gap-4">
          {#if verifyError}
            <Alert.Root variant="destructive">
              <AlertCircleIcon />
              <Alert.Description>{verifyError}</Alert.Description>
            </Alert.Root>
          {/if}

          <Field.Field>
            <Field.FieldLabel for="verify-totp-code">Authenticator Code</Field.FieldLabel>
            <Input
              id="verify-totp-code"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength={6}
              placeholder="000000"
              class="text-center font-mono text-lg tracking-[0.35em]"
              bind:value={verifyCode}
              required
            />
          </Field.Field>

          {#if pendingSetup.backupCodes.length > 0}
            <div class="space-y-2 rounded-md border bg-muted/40 p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-medium">Preview recovery codes</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onclick={() =>
                    void copyText(pendingSetup?.backupCodes.join("\n") ?? "", "Backup codes")}
                >
                  <CopyIcon data-icon="inline-start" />
                  Copy
                </Button>
              </div>
              <div class="grid grid-cols-2 gap-1 font-mono text-xs">
                {#each pendingSetup.backupCodes as code (code)}
                  <span class="rounded bg-background px-2 py-0.5 text-center">{code}</span>
                {/each}
              </div>
            </div>
          {/if}
        </Card.Content>
        <Card.Footer class="mt-4 flex flex-wrap gap-2">
          <Button type="submit" disabled={verifying}>
            {#if verifying}
              <Spinner data-icon="inline-start" />
              Activating...
            {:else}
              <ShieldCheckIcon data-icon="inline-start" />
              Verify &amp; Activate
            {/if}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={verifying}
            onclick={() => (pendingSetup = null)}
          >
            Cancel
          </Button>
        </Card.Footer>
      </form>
    </Card.Root>
  </div>
{:else}
  <Card.Root class="max-w-lg">
    <Card.Header>
      <Card.Title class="flex items-center gap-2">
        <ShieldCheckIcon class="size-5 text-primary" />
        Enable Authenticator App
      </Card.Title>
      <Card.Description>
        Confirm your password to generate a private QR setup key for your authenticator app.
      </Card.Description>
    </Card.Header>
    <form onsubmit={startEnrollment}>
      <Card.Content class="flex flex-col gap-4">
        {#if setupError}
          <Alert.Root variant="destructive">
            <AlertCircleIcon />
            <Alert.Description>{setupError}</Alert.Description>
          </Alert.Root>
        {/if}

        <Field.Field>
          <Field.FieldLabel for="setup-password">Current Password</Field.FieldLabel>
          <Input
            id="setup-password"
            type="password"
            autocomplete="current-password"
            bind:value={setupPassword}
            required
          />
        </Field.Field>
      </Card.Content>
      <Card.Footer class="mt-4">
        <Button type="submit" disabled={startingSetup}>
          {#if startingSetup}
            <Spinner data-icon="inline-start" />
            Generating secret...
          {:else}
            <KeyRoundIcon data-icon="inline-start" />
            Set Up Authenticator
          {/if}
        </Button>
      </Card.Footer>
    </form>
  </Card.Root>
{/if}

<Dialog.Root bind:open={disableDialogOpen}>
  <Dialog.Content class="sm:max-w-md">
    <Dialog.Header>
      <Dialog.Title>Disable Two-Factor Authentication?</Dialog.Title>
      <Dialog.Description>
        Your portal login will fall back to password-only authentication until you enroll a new
        authenticator app.
      </Dialog.Description>
    </Dialog.Header>

    <form onsubmit={disableAuthenticator} class="flex flex-col gap-4">
      {#if disableError}
        <Alert.Root variant="destructive">
          <AlertCircleIcon />
          <Alert.Description>{disableError}</Alert.Description>
        </Alert.Root>
      {/if}

      <Field.Field>
        <Field.FieldLabel for="disable-password">Confirm Password</Field.FieldLabel>
        <Input
          id="disable-password"
          type="password"
          autocomplete="current-password"
          bind:value={disablePassword}
          required
        />
      </Field.Field>

      <Dialog.Footer>
        <Button
          type="button"
          variant="outline"
          disabled={disabling}
          onclick={() => (disableDialogOpen = false)}
        >
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={disabling}>
          {#if disabling}
            <Spinner data-icon="inline-start" />
            Disabling...
          {:else}
            Disable 2FA
          {/if}
        </Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>
