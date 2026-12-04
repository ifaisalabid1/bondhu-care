<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { authClient } from "#lib/auth-client.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { resetPasswordInputSchema } from "#lib/schemas/staff.js";
  import { toast } from "svelte-sonner";

  let newPassword = $state("");
  let confirmPassword = $state("");
  let submitting = $state(false);
  let formError = $state<string | null>(null);
  let fieldErrors = $state<{ newPassword?: string; confirmPassword?: string }>({});

  const token = $derived(page.url.searchParams.get("token") ?? "");
  const linkError = $derived(page.url.searchParams.get("error"));

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    formError = null;
    fieldErrors = {};

    const parsed = resetPasswordInputSchema.safeParse({
      token,
      newPassword,
      confirmPassword
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      fieldErrors = {
        newPassword: flat.newPassword?.[0],
        confirmPassword: flat.confirmPassword?.[0]
      };
      if (flat.token?.[0]) {
        formError = flat.token[0];
      }
      return;
    }

    submitting = true;
    try {
      const result = await authClient.resetPassword({
        token: parsed.data.token,
        newPassword: parsed.data.newPassword
      });

      if (result.error) {
        formError = result.error.message || "Reset link is invalid or has expired.";
        return;
      }

      toast.success("Password updated. You can now sign in.");
      await goto(resolve("/admin/login"), { invalidateAll: true });
    } catch {
      formError = "Unable to update password right now. Please try again.";
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>Set New Password | Bondhu Care Admin</title>
</svelte:head>

<Card.Root class="w-full max-w-md">
  <Card.Header>
    <Card.Title>Set New Password</Card.Title>
    <Card.Description>Choose a strong password of at least 10 characters.</Card.Description>
  </Card.Header>

  {#if linkError || !token}
    <Card.Content class="flex flex-col gap-4">
      <Alert.Root variant="destructive">
        <AlertCircleIcon />
        <Alert.Title>Invalid or expired link</Alert.Title>
        <Alert.Description>
          This password reset link is missing or has expired. Please request a new one.
        </Alert.Description>
      </Alert.Root>
    </Card.Content>
    <Card.Footer>
      <Button href={resolve("/admin/forgot-password")} class="w-full">Request a new link</Button>
    </Card.Footer>
  {:else}
    <form onsubmit={handleSubmit}>
      <Card.Content class="flex flex-col gap-4">
        {#if formError}
          <Alert.Root variant="destructive">
            <AlertCircleIcon />
            <Alert.Title>Could not reset password</Alert.Title>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Root>
        {/if}

        <Field.FieldGroup>
          <Field.Field data-invalid={fieldErrors.newPassword ? true : undefined}>
            <Field.FieldLabel for="new-password">New Password</Field.FieldLabel>
            <Input
              id="new-password"
              type="password"
              autocomplete="new-password"
              bind:value={newPassword}
              aria-invalid={fieldErrors.newPassword ? true : undefined}
              required
            />
            <Field.FieldDescription>Minimum 10 characters.</Field.FieldDescription>
            {#if fieldErrors.newPassword}
              <Field.FieldError>{fieldErrors.newPassword}</Field.FieldError>
            {/if}
          </Field.Field>

          <Field.Field data-invalid={fieldErrors.confirmPassword ? true : undefined}>
            <Field.FieldLabel for="confirm-password">Confirm Password</Field.FieldLabel>
            <Input
              id="confirm-password"
              type="password"
              autocomplete="new-password"
              bind:value={confirmPassword}
              aria-invalid={fieldErrors.confirmPassword ? true : undefined}
              required
            />
            {#if fieldErrors.confirmPassword}
              <Field.FieldError>{fieldErrors.confirmPassword}</Field.FieldError>
            {/if}
          </Field.Field>
        </Field.FieldGroup>
      </Card.Content>
      <Card.Footer class="mt-4">
        <Button type="submit" class="w-full" disabled={submitting}>
          {#if submitting}
            <Spinner data-icon="inline-start" />
            Updating password...
          {:else}
            Update password
          {/if}
        </Button>
      </Card.Footer>
    </form>
  {/if}
</Card.Root>
