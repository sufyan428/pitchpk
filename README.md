# PitchPK

A startup and investor marketplace for Pakistan. Founders publish structured pitches, verified investors browse active deal flow, and both sides talk in private deal rooms with real-time messaging, attachments, and scheduled meetings.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Motion, and Supabase (Postgres, Auth, Realtime, Storage).

**Live Site:** [https://pitchpk-eight.vercel.app](https://pitchpk-eight.vercel.app)

## Highlights

- **Warm Cream & Botanical Sage Design System:** Calm linen-cream workspace canvas (`#F6F2E9`), botanical sage sidebar (`#DDE5D8`) with floating active pill navigation, soft ivory cards (`#FFFDF8`), forest emerald primary actions (`#1B5E42`), warm terracotta accents (`#D97852`), and full dark mode support. Zero glassmorphism.
- **Simple Username + Password Auth with Role Fields:** No email confirmation links or phone formatting friction. Founders enter their startup name and primary sector; investors enter their firm or angel name and focus sector and unlock verified deal flow immediately.
- **1-Click Demo Access:** Built-in **Founder Demo** and **Investor Demo** buttons on `/login` and `/signup` let visitors explore every workspace tab immediately.
- **Private Deal Rooms & Security:** Row-level security on every table, `SECURITY DEFINER` RPCs for view counts, room creation, and meetings, and signed URLs for private room attachments.

## Local Development & Verification

```bash
npm install
cp .env.example .env.local
npm run dev
```

Run checks and full-site E2E verification:

```bash
npm run check      # tsc --noEmit && eslint .
npm run build      # Next.js 16 production build
npm run test:e2e   # Full Playwright E2E across all pages and dashboard tabs
```

See [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) for the full automated test report.
