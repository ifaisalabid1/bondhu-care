<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import KeyRoundIcon from "@lucide/svelte/icons/key-round";
  import ShieldCheckIcon from "@lucide/svelte/icons/shield-check";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { authClient } from "#lib/auth-client.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import { Checkbox } from "#lib/components/ui/checkbox/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import {
    backupCodeInputSchema,
    loginInputSchema,
    totpCodeInputSchema
  } from "#lib/schemas/staff.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  let step = $state<"credentials" | "two_factor">("credentials");
  let useBackupCode = $state(false);

  let email = $state("");
  let password = $state("");
  let twoFactorCode = $state("");
  let trustDevice = $state(false);

  let submitting = $state(false);
  let formError = $state<string | null>(null);
  let fieldErrors = $state<{ email?: string; password?: string; code?: string }>({});

  async function handleCredentialsSubmit(event: SubmitEvent) {
    event.preventDefault();
    formError = null;
    fieldErrors = {};

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      fieldErrors = {
        email: flat.email?.[0],
        password: flat.password?.[0]
      };
      return;
    }

    submitting = true;
    try {
      const result = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password
      });

      if (result.error) {
        formError = result.error.message || "Invalid email or password.";
        return;
      }

      if (
        result.data &&
        typeof result.data === "object" &&
        "twoFactorRedirect" in result.data &&
        result.data.twoFactorRedirect
      ) {
        step = "two_factor";
        useBackupCode = false;
        twoFactorCode = "";
        return;
      }

      // eslint-disable-next-line svelte/no-navigation-without-resolve
      await goto(data.nextPath, { invalidateAll: true });
    } catch {
      formError = "Unable to sign in right now. Please try again.";
    } finally {
      submitting = false;
    }
  }

  async function handleTwoFactorSubmit(event: SubmitEvent) {
    event.preventDefault();
    formError = null;
    fieldErrors = {};

    const parsed = (useBackupCode ? backupCodeInputSchema : totpCodeInputSchema).safeParse({
      code: twoFactorCode
    });

    if (!parsed.success) {
      fieldErrors = {
        code: parsed.error.flatten().fieldErrors.code?.[0]
      };
      return;
    }

    submitting = true;
    try {
      const result = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({
            code: parsed.data.code,
            trustDevice
          })
        : await authClient.twoFactor.verifyTotp({
            code: parsed.data.code,
            trustDevice
          });

      if (result.error) {
        formError = result.error.message || "Invalid verification code. Please try again.";
        return;
      }

      // eslint-disable-next-line svelte/no-navigation-without-resolve
      await goto(data.nextPath, { invalidateAll: true });
    } catch {
      formError = "Unable to verify your code right now. Please try again.";
    } finally {
      submitting = false;
    }
  }

  function toggleBackupMode() {
    useBackupCode = !useBackupCode;
    twoFactorCode = "";
    formError = null;
    fieldErrors = {};
  }

  function backToCredentials() {
    step = "credentials";
    useBackupCode = false;
    twoFactorCode = "";
    password = "";
    formError = null;
    fieldErrors = {};
  }
</script>

<svelte:head>
  <title>Staff Sign In | Bondhu Care Admin</title>
</svelte:head>

<Card.Root class="w-full max-w-md">
  {#if step === "credentials"}
    <Card.Header>
      <Card.Title>Bondhu Care Staff Portal</Card.Title>
      <Card.Description>
        Sign in with your coordinator or administrator credentials.
      </Card.Description>
    </Card.Header>
    <form onsubmit={handleCredentialsSubmit}>
      <Card.Content class="flex flex-col gap-4">
        {#if formError}
          <Alert.Root variant="destructive">
            <AlertCircleIcon />
            <Alert.Title>Sign in failed</Alert.Title>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Root>
        {/if}

        <Field.FieldGroup>
          <Field.Field data-invalid={fieldErrors.email ? true : undefined}>
            <Field.FieldLabel for="email">Work Email</Field.FieldLabel>
            <Input
              id="email"
              type="email"
              autocomplete="email"
              bind:value={email}
              aria-invalid={fieldErrors.email ? true : undefined}
              required
            />
            {#if fieldErrors.email}
              <Field.FieldError>{fieldErrors.email}</Field.FieldError>
            {/if}
          </Field.Field>

          <Field.Field data-invalid={fieldErrors.password ? true : undefined}>
            <div class="flex items-center justify-between gap-2">
              <Field.FieldLabel for="password">Password</Field.FieldLabel>
              <a
                href={resolve("/admin/forgot-password")}
                class="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              autocomplete="current-password"
              bind:value={password}
              aria-invalid={fieldErrors.password ? true : undefined}
              required
            />
            {#if fieldErrors.password}
              <Field.FieldError>{fieldErrors.password}</Field.FieldError>
            {/if}
          </Field.Field>
        </Field.FieldGroup>
      </Card.Content>
      <Card.Footer class="mt-4 flex flex-col gap-2">
        <Button type="submit" class="w-full" disabled={submitting}>
          {#if submitting}
            <Spinner data-icon="inline-start" />
            Signing in...
          {:else}
            Sign in
          {/if}
        </Button>
      </Card.Footer>
    </form>
  {:else}
    <Card.Header>
      <Card.Title class="flex items-center gap-2">
        {#if useBackupCode}
          <KeyRoundIcon class="size-5 text-primary" />
          Backup Recovery Code
        {:else}
          <ShieldCheckIcon class="size-5 text-primary" />
          Two-Factor Authentication
        {/if}
      </Card.Title>
      <Card.Description>
        {#if useBackupCode}
          Enter one of your single-use recovery codes saved during authenticator setup.
        {:else}
          Open your authenticator app and enter the 6-digit verification code for {email}.
        {/if}
      </Card.Description>
    </Card.Header>
    <form onsubmit={handleTwoFactorSubmit}>
      <Card.Content class="flex flex-col gap-4">
        {#if formError}
          <Alert.Root variant="destructive">
            <AlertCircleIcon />
            <Alert.Title>Verification failed</Alert.Title>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Root>
        {/if}

        <Field.Field data-invalid={fieldErrors.code ? true : undefined}>
          <Field.FieldLabel for="two-factor-code">
            {useBackupCode ? "Recovery Code" : "6-Digit Authenticator Code"}
          </Field.FieldLabel>
          <Input
            id="two-factor-code"
            type="text"
            inputmode={useBackupCode ? "text" : "numeric"}
            autocomplete={useBackupCode ? "off" : "one-time-code"}
            maxlength={useBackupCode ? 64 : 6}
            placeholder={useBackupCode ? "xxxxx-xxxxx" : "000000"}
            class={useBackupCode ? "font-mono" : "text-center font-mono text-lg tracking-[0.35em]"}
            bind:value={twoFactorCode}
            aria-invalid={fieldErrors.code ? true : undefined}
            required
          />
          {#if fieldErrors.code}
            <Field.FieldError>{fieldErrors.code}</Field.FieldError>
          {/if}
        </Field.Field>

        <div class="flex items-center gap-2">
          <Checkbox id="trust-device" bind:checked={trustDevice} />
          <label for="trust-device" class="text-xs text-muted-foreground select-none">
            Trust this browser for 30 days
          </label>
        </div>
      </Card.Content>
      <Card.Footer class="mt-4 flex flex-col gap-2">
        <Button type="submit" class="w-full" disabled={submitting}>
          {#if submitting}
            <Spinner data-icon="inline-start" />
            Verifying...
          {:else}
            Verify &amp; Sign in
          {/if}
        </Button>

        <div class="flex w-full items-center justify-between gap-2 pt-1">
          <Button type="button" variant="link" size="sm" class="px-0" onclick={toggleBackupMode}>
            {useBackupCode ? "Use authenticator 6-digit code" : "Use backup recovery code"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onclick={backToCredentials}>
            <ArrowLeftIcon data-icon="inline-start" />
            Back
          </Button>
        </div>
      </Card.Footer>
    </form>
  {/if}
</Card.Root>
