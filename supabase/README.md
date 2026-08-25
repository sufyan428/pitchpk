# Database

The schema lives in the Supabase project **pitch** (`nejgdqdtvtlyjehmxsmv`) and
is managed as ordered migrations. They were applied in this sequence:

| # | Migration | What it does |
|---|-----------|--------------|
| 1 | `phone_first_identity` | Makes the mobile number the unique human identifier, drops the email requirement, rewrites the signup trigger, and adds the trigger that stops a client rewriting its own `role` / `is_profile_completed` / phone. |
| 2 | `rls_hardening` | Rewrites every RLS policy: sender/author identity checks, real `WITH CHECK` clauses on updates, column-level grants so phone numbers are not readable by other members, and immutable membership on deal rooms. |
| 3 | `domain_rpcs_and_engagement` | Server-side operations that the client must not decide: `my_profile`, `record_pitch_view`, `complete_investor_profile`, `open_pitch_room`, `schedule_meeting`. Adds unique-viewer analytics and real post likes. |
| 4 | `realtime_and_storage` | Adds the tables to the `supabase_realtime` publication (it was empty, so every subscription in the app was a no-op) and writes storage policies scoped to deal-room membership. |
| 5 | `least_privilege_cleanup` | Revokes the EXECUTE grant Postgres hands to `PUBLIC` on every new function, and removes `anon` table grants. |
| 6 | `fix_grants_for_policy_helpers` | Re-grants EXECUTE on the predicate helpers — RLS evaluates policy expressions as the *querying* role, so revoking them broke every policy that called one. |
| 7 | `drop_unused_rpc_param` | Removes a dead parameter from `complete_investor_profile`. |
| 8 | `public_platform_stats` | Aggregate-only counts for the signed-out marketing page. |
| 9 | `value_range_constraints` | CHECK constraints for funding, equity, experience and content length. |

## Working with it

Migrations were applied through the Supabase MCP server. To pull them into a
local CLI workflow:

```bash
npx supabase link --project-ref nejgdqdtvtlyjehmxsmv
npx supabase db pull          # writes the current schema to supabase/migrations
npx supabase gen types typescript --linked > types/supabase.ts
```

Regenerate `types/supabase.ts` after **every** schema change — it is the
contract the whole app type-checks against.

## Two rules worth keeping

1. **Never grant a client write access to a field it should not be able to
   decide.** `role`, `is_profile_completed`, `views_count` and deal-room
   membership are all set by the database, never by the browser.
2. **An RLS policy is authorisation, not validation.** Anything running as the
   table owner (including a `SECURITY DEFINER` function) bypasses policies, so
   invariants that must always hold are CHECK constraints as well.
