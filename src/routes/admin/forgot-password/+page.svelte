<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
  import { resolve } from "$app/paths";
  import { authClient } from "#lib/auth-client.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { forgotPasswordInputSchema } from "#lib/schemas/staff.js";

  let email = $state("");
  let submitting = $state(false);
  let submitted = $state(false);
  let formError = $state<string | null>(null);
  let emailError = $state<string | null>(null);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    formError = null;
    emailError = null;

    const parsed = forgotPasswordInputSchema.safeParse({ email });
    if (!parsed.success) {
      emailError = parsed.error.flatten().fieldErrors.email?.[0] ?? "Enter a valid email address";
      return;
    }

    submitting = true;
    try {
      const redirectTo = `${window.location.origin}${resolve("/admin/reset-password")}`;
      const result = await authClient.requestPasswordReset({
        email: parsed.data.email,
        redirectTo
      });

      if (result.error) {
        formError = result.error.message || "Could not process password reset request.";
        return;
      }

      submitted = true;
    } catch {
      formError = "Unable to send reset email right now. Please try again.";
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>Reset Password Request | Bondhu Care Admin</title>
</svelte:head>

<Card.Root class="w-full max-w-md">
  <Card.Header>
    <Card.Title>Forgot Password</Card.Title>
    <Card.Description>
      Enter your staff email address to receive a one-time password reset link.
    </Card.Description>
  </Card.Header>

  {#if submitted}
    <Card.Content class="flex flex-col gap-4">
      <Alert.Root>
        <CheckCircle2Icon />
        <Alert.Title>Check your inbox</Alert.Title>
        <Alert.Description>
          If a staff account exists for that email, a reset link has been sent.
        </Alert.Description>
      </Alert.Root>
    </Card.Content>
    <Card.Footer>
      <Button href={resolve("/admin/login")} variant="outline" class="w-full">
        Back to sign in
      </Button>
    </Card.Footer>
  {:else}
    <form onsubmit={handleSubmit}>
      <Card.Content class="flex flex-col gap-4">
        {#if formError}
          <Alert.Root variant="destructive">
            <AlertCircleIcon />
            <Alert.Title>Request failed</Alert.Title>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Root>
        {/if}

        <Field.FieldGroup>
          <Field.Field data-invalid={emailError ? true : undefined}>
            <Field.FieldLabel for="reset-email">Work Email</Field.FieldLabel>
            <Input
              id="reset-email"
              type="email"
              autocomplete="email"
              bind:value={email}
              aria-invalid={emailError ? true : undefined}
              required
            />
            {#if emailError}
              <Field.FieldError>{emailError}</Field.FieldError>
            {/if}
          </Field.Field>
        </Field.FieldGroup>
      </Card.Content>
      <Card.Footer class="mt-4 flex flex-col gap-2">
        <Button type="submit" class="w-full" disabled={submitting}>
          {#if submitting}
            <Spinner data-icon="inline-start" />
            Sending link...
          {:else}
            Send reset link
          {/if}
        </Button>
        <Button href={resolve("/admin/login")} variant="ghost" class="w-full">
          Back to sign in
        </Button>
      </Card.Footer>
    </form>
  {/if}
</Card.Root>
