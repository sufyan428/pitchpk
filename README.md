# PitchPK

A startup and investor marketplace for Pakistan. Founders publish structured
pitches, verified investors browse deal flow, and the two sides talk in private
deal rooms with real-time messaging, attachments and a shared meeting schedule.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and Supabase
(Postgres, Auth, Realtime, Storage).

---

## Getting started

```bash
npm install
cp .env.example .env.local     # fill in your Supabase URL and anon key
npm run dev                    # http://localhost:3000
```

Verification before pushing:

```bash
npm run check     # tsc --noEmit && eslint .
npm run build
```

> **Windows note:** run commands from the canonically-cased project path
> (`C:\Users\<you>\Desktop\...`, not `\desktop\...`). A case-mismatched working
> directory makes Turbopack resolve Next's internals under two different paths,
> and the production build then fails during prerender with
> `Invariant: Expected workStore to be initialized`.

---

## Authentication: no email

Accounts are **name + mobile number + password**. There is no email field
anywhere in the product.

Supabase Auth needs an email or a verified phone channel to hold a password,
and verified phone requires a paid SMS provider. So the number is normalised to
E.164 (`0300 1234567` → `+923001234567`) and mapped to a deterministic internal
alias — `923001234567@users.pitchpk.app` — which is never displayed, never
mailed to, and never typed by a user. The real number lives on
`profiles.phone_number`, which is unique, immutable, and readable only by its
owner.

Normalisation and the alias live in `lib/phone.ts`.

---

## Architecture

```
app/
  (marketing)/          Public pages, statically prerendered
  dashboard/
    layout.tsx          Auth boundary — resolves the user server-side
    (workspace)/        Signed-in app, behind the investor-verification gate
    (onboarding)/       Investor verification, deliberately outside that gate
components/
  ui/                   Design system: button, field, modal, toast, primitives
  providers/            Theme and session context
  dashboard/            Feature components
  marketing/            Landing, nav, footer, legal
lib/
  supabase/             client (browser) · server (RSC) · proxy · public
  phone.ts errors.ts format.ts env.ts constants.ts
proxy.ts                Session refresh + route guards + security headers
supabase/README.md      Schema and migration history
```

### A few decisions worth knowing

**Auth is enforced twice, on purpose.** `proxy.ts` refreshes the Supabase
session cookie and redirects unauthenticated visitors, but it is a convenience
gate, not the security boundary. Every protected page independently resolves
the user server-side, so a proxy bypass still hands out nothing.

**The onboarding route sits in its own route group.** Gating
`/dashboard/complete-profile` on having a completed profile is a redirect loop;
`(onboarding)` is a sibling of `(workspace)` so the gate cannot apply to itself.

**Server components fetch, client components interact.** Lists and detail pages
are server-rendered, so there is no request waterfall and no spinner flash. Only
things that need state — forms, the chat room, filters — are client components.

**Anything the client must not decide is a database RPC.** View counts,
investor verification, deal-room creation and meeting scheduling all run as
`SECURITY DEFINER` functions that do their own validation. The browser cannot
set its own `role`, mark itself verified, or write a view count.

**Filters live in the URL.** `/dashboard/browse?q=agri&category=Agritech` is
shareable, survives a refresh, and lets results render on the server.

---

## Security posture

- Row-level security on every table, with `WITH CHECK` on every write policy.
- Message and post inserts are pinned to `auth.uid()` — no identity spoofing.
- `role`, `is_profile_completed`, `phone_number` and deal-room membership are
  immutable from the client, enforced by column grants *and* a trigger.
- Phone numbers are not readable by other members (column-level grants).
- Deal-room attachments live in a private bucket, served via one-hour signed
  URLs, with storage policies scoped to room membership.
- `anon` has no table grants; the marketing page reads aggregate counts through
  a single definer function.
- CHECK constraints back the policies, because a policy is authorisation and
  anything running as the table owner bypasses it.

### Left to do in the Supabase dashboard

Two settings cannot be changed through the API and are worth turning on:

1. **Auth → Passwords → Leaked password protection** (checks new passwords
   against HaveIBeenPwned). Currently off.
2. **Auth → Rate limits** — tighten sign-in attempts per IP.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (type errors fail it) |
| `npm start` | Serve the build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run check` | Typecheck then lint |
