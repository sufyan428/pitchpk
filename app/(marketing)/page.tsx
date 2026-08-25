import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

import { createPublicClient } from '@/lib/supabase/public';
import { formatCompactCurrency, formatCompactNumber } from '@/lib/format';
import { PITCH_CATEGORIES } from '@/lib/constants';
import { ButtonLink } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

/** Live figures, refreshed hourly — no invented vanity metrics. */
export const revalidate = 3600;

async function loadPlatformStats() {
  try {
    // Signed-out visitors have no table grants, so this goes through an
    // aggregate-only RPC rather than exposing rows to `anon`.
    const { data } = await createPublicClient().rpc('platform_stats');
    const row = data?.[0];
    return {
      pitches: Number(row?.live_pitches ?? 0),
      investors: Number(row?.verified_investors ?? 0),
    };
  } catch {
    // The landing page must render even if the database is unreachable.
    return { pitches: 0, investors: 0 };
  }
}

const FEATURES = [
  {
    icon: <ShieldCheck />,
    title: 'Privacy you actually control',
    body: 'Publish a pitch to the whole network, or restrict it to verified investors only. The restriction is enforced by database policy, not by hiding a button.',
  },
  {
    icon: <MessageSquare />,
    title: 'Private deal rooms',
    body: 'One room per investor per pitch. Real-time messaging, file attachments served over short-lived signed links, and a shared meeting schedule.',
  },
  {
    icon: <Eye />,
    title: 'Honest analytics',
    body: 'See how many distinct investors opened your pitch and how many rooms it produced. Counted once per viewer, server-side, so the number means something.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Sign up with your mobile number',
    body: 'Name, number, password. No email, no verification links to chase.',
  },
  {
    step: '02',
    title: 'Publish or browse',
    body: 'Founders fill in a structured pitch. Investors verify once, then get full deal flow.',
  },
  {
    step: '03',
    title: 'Talk in a private room',
    body: 'An investor opens a room, you both talk, share documents, and lock in a meeting.',
  },
];

export default async function HomePage() {
  const stats = await loadPlatformStats();

  return (
    <>
      {/* Hero */}
      <section className="brand-glow relative overflow-hidden px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-7 text-center">
          <Badge tone="primary" className="px-3.5 py-1.5 text-xs">
            <Sparkles />
            Startup &amp; investment marketplace for Pakistan
          </Badge>

          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            Where visionary{' '}
            <span className="text-primary underline decoration-accent/50 decoration-4 underline-offset-8">
              founders
            </span>{' '}
            meet smart capital
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            PitchPK connects high-growth Pakistani startups with verified angel
            investors through structured pitches, real numbers, and private deal
            rooms built for confidential diligence.
          </p>

          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <ButtonLink href="/signup?role=pitcher" size="lg" className="w-full sm:w-auto">
              <TrendingUp />
              Pitch your startup
            </ButtonLink>
            <ButtonLink
              href="/signup?role=investor"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Briefcase />
              Join as an investor
            </ButtonLink>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs font-semibold text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-primary" />
              Free for early-stage founders
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" />
              Verified investor access
            </li>
            <li className="flex items-center gap-1.5">
              <Lock className="size-4 text-primary" />
              Per-pitch confidentiality
            </li>
          </ul>
        </div>
      </section>

      {/* Live platform figures */}
      <section
        aria-label="Platform activity"
        className="border-y border-border bg-secondary/40 py-12"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">
          <StatBlock
            value={formatCompactNumber(stats.pitches)}
            label="Live pitches"
          />
          <StatBlock
            value={formatCompactNumber(stats.investors)}
            label="Verified investors"
          />
          <StatBlock value={formatCompactCurrency(0)} label="Platform fees" />
          <StatBlock value="100%" label="Rooms private by default" />
        </div>
      </section>

      {/* Sectors */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Built for the sectors Pakistan is actually building in
          </h2>
          <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
            Every pitch is tagged, filterable, and comparable on the numbers that
            matter — the ask, the equity, and the traction behind it.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {PITCH_CATEGORIES.filter((category) => category !== 'Other').map(
            (category) => (
              <Link
                key={category}
                href="/signup?role=investor"
                className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-e2"
              >
                {category}
              </Link>
            ),
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-secondary/30 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 space-y-3 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">
              How it works
            </span>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Three steps from idea to conversation
            </h2>
          </div>

          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <li key={item.step}>
                <Card className="h-full p-7">
                  <span className="font-display text-3xl font-extrabold text-primary/25">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-3 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-accent">
            The PitchPK advantage
          </span>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Engineered for modern venture standards
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="space-y-4 p-8">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary [&_svg]:size-6">
                {feature.icon}
              </div>
              <h3 className="font-display text-lg font-bold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.body}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-e4 sm:px-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-accent/25 blur-3xl"
          />
          <div className="relative space-y-5">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Ready to accelerate your venture?
            </h2>
            <p className="mx-auto max-w-2xl text-base text-primary-foreground/85 sm:text-lg">
              Join the founders and investors building Pakistan&rsquo;s next
              generation of companies.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Link
                href="/signup?role=pitcher"
                className="rounded-lg bg-card px-7 py-3.5 text-base font-bold text-primary shadow-e2 transition-transform hover:scale-[1.02]"
              >
                Create your free pitch
              </Link>
              <Link
                href="/what-is-pitchpk"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-foreground/25 px-7 py-3.5 text-base font-bold transition-colors hover:bg-primary-foreground/10"
              >
                See how it works
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="space-y-1">
      <p className="font-display text-3xl font-extrabold text-primary sm:text-4xl">
        {value}
      </p>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground sm:text-sm">
        {label}
      </p>
    </div>
  );
}
