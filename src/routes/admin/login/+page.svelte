<script lang="ts">
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { authClient } from "#lib/auth-client.js";
  import * as Alert from "#lib/components/ui/alert/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import * as Card from "#lib/components/ui/card/index.js";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Input } from "#lib/components/ui/input/index.js";
  import { Spinner } from "#lib/components/ui/spinner/index.js";
  import { loginInputSchema } from "#lib/schemas/staff.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  let email = $state("");
  let password = $state("");
  let submitting = $state(false);
  let formError = $state<string | null>(null);
  let fieldErrors = $state<{ email?: string; password?: string }>({});

  async function handleSubmit(event: SubmitEvent) {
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

      // eslint-disable-next-line svelte/no-navigation-without-resolve
      await goto(data.nextPath, { invalidateAll: true });
    } catch {
      formError = "Unable to sign in right now. Please try again.";
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>Staff Sign In | Bondhu Care Admin</title>
</svelte:head>

<Card.Root class="w-full max-w-md">
  <Card.Header>
    <Card.Title>Bondhu Care Staff Portal</Card.Title>
    <Card.Description>Sign in with your coordinator or administrator credentials.</Card.Description>
  </Card.Header>
  <form onsubmit={handleSubmit}>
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
</Card.Root>
