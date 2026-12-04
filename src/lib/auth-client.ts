import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";
import { staffRoles } from "#lib/permissions.js";

export const authClient = createAuthClient({
  plugins: [
    adminClient({
      roles: staffRoles
    })
  ]
});
