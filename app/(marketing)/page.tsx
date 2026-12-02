import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase/public';
import { formatCompactCurrency, formatCompactNumber } from '@/lib/format';
import { PITCH_CATEGORIES } from '@/lib/constants';
import { ButtonLink } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export const revalidate = 3600;

async function loadPlatformStats() {
  try {
    const { data } = await createPublicClient().rpc('platform_stats');
    const row = data?.[0];
    return {
      pitches: Number(row?.live_pitches ?? 0),
      investors: Number(row?.verified_investors ?? 0),
    };
  } catch {
    return { pitches: 0, investors: 0 };
  }
}

const PREVIEW_DEALS = [
  {
    name: 'KisanPay',
    sector: 'Agritech',
    ask: '$120k',
    equity: '10%',
    city: 'Lahore',
    tone: 'bg-[#DCE8DC] text-[#1B5E42]',
  },
  {
    name: 'Zayr Health',
    sector: 'HealthTech',
    ask: '$200k',
    equity: '12%',
    city: 'Karachi',
    tone: 'bg-[#F5E0D3] text-[#9E4927]',
  },
  {
    name: 'FleetGrid',
    sector: 'Logistics',
    ask: '$150k',
    equity: '8%',
    city: 'Islamabad',
    tone: 'bg-[#E3E7F0] text-[#2B4370]',
  },
  {
    name: 'BazaarFlow',
    sector: 'Fintech',
    ask: '$250k',
    equity: '14%',
    city: 'Karachi',
    tone: 'bg-[#EFE6D2] text-[#7D5817]',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Pick your role',
    body: 'Create an account with a simple username, password, and two quick details.',
  },
  {
    num: '02',
    title: 'Publish or browse',
    body: 'Founders share structured numbers. Investors filter active startups by sector.',
  },
  {
    num: '03',
    title: 'Meet in private rooms',
    body: 'Start a direct conversation, share pitch files, and book a meeting inside PitchPK.',
  },
];

export default async function HomePage() {
  const stats = await loadPlatformStats();

  return (
    <>
      {/* Split Hero with Tactile Workspace Preview */}
      <section className="px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge tone="primary" className="px-3 py-1">
              Pakistan Startup Marketplace
            </Badge>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
              Structured pitches and private deal rooms.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
              PitchPK brings Pakistani founders and verified investors into one calm workspace with clear numbers, direct chat, and scheduled meetings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink href="/signup?role=pitcher" size="lg">
                Pitch your startup
              </ButtonLink>
              <ButtonLink href="/signup?role=investor" variant="outline" size="lg">
                Join as investor
              </ButtonLink>
            </div>

            <p className="text-xs text-muted-foreground">
              Want to look around first?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Try the 1-click Founder or Investor demo
              </Link>
            </p>
          </div>

          {/* Interactive-style Botanical Sage & Warm Cream Preview Frame */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-e4">
              <div className="grid grid-cols-12">
                {/* Mini Botanical Sage Sidebar */}
                <div className="col-span-4 border-r border-sidebar-border bg-sidebar p-4">
                  <div className="mb-5 flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-primary text-xs font-extrabold text-primary-foreground">
                      P
                    </span>
                    <span className="text-sm font-bold text-foreground">PitchPK</span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="rounded-xl px-2.5 py-2 text-muted-foreground">
                      Overview
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-sidebar-active px-2.5 py-2 font-semibold text-foreground shadow-e1">
                      <span>Browse Deals</span>
                      <span className="text-[10px] text-muted-foreground">&rsaquo;</span>
                    </div>
                    <div className="rounded-xl px-2.5 py-2 text-muted-foreground">
                      Deal Rooms
                    </div>
                    <div className="rounded-xl px-2.5 py-2 text-muted-foreground">
                      Investors
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl bg-accent-card p-3 text-center">
                    <p className="text-[11px] font-bold text-foreground">Private Rooms</p>
                    <span className="mt-2 inline-block rounded-full bg-accent px-3 py-1 text-[10px] font-semibold text-accent-foreground">
                      Open Demo
                    </span>
                  </div>
                </div>

                {/* Mini Warm Cream Deal Grid */}
                <div className="col-span-8 bg-background p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground">
                        PitchPK &rsaquo; Browse Deals
                      </p>
                      <p className="text-base font-bold text-foreground">Active Pitches</p>
                    </div>
                    <span className="rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold text-background">
                      All {Math.max(stats.pitches, 4)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {PREVIEW_DEALS.map((deal) => (
                      <div
                        key={deal.name}
                        className="rounded-2xl border border-border bg-card p-3 shadow-e1"
                      >
                        <div
                          className={`mb-2.5 flex h-14 items-end rounded-xl p-2.5 text-[10px] font-bold ${deal.tone}`}
                        >
                          {deal.sector}
                        </div>
                        <p className="truncate text-xs font-bold text-foreground">
                          {deal.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{deal.city}</p>
                        <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-[11px] font-semibold">
                          <span className="text-primary">{deal.ask}</span>
                          <span className="text-accent">{deal.equity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Figures */}
      <section aria-label="Platform activity" className="border-y border-border bg-card py-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">
          <StatBlock value={formatCompactNumber(stats.pitches)} label="Live pitches" />
          <StatBlock value={formatCompactNumber(stats.investors)} label="Verified investors" />
          <StatBlock value={formatCompactCurrency(0)} label="Platform fee" />
          <StatBlock value="Private" label="Deal rooms" />
        </div>
      </section>

      {/* Sectors */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Explore active sectors</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Filter startups by sector, funding ask, and equity offered.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          {PITCH_CATEGORIES.filter((category) => category !== 'Other').map((category) => (
            <Link
              key={category}
              href="/login"
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      {/* Three Steps */}
      <section className="border-y border-border bg-sidebar/60 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">How PitchPK works</h2>
          </div>

          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map((item) => (
              <li key={item.num}>
                <Card className="h-full p-6">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {item.num}
                  </span>
                  <h3 className="mt-4 text-base font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Clean Solid Emerald CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-14">
          <h2 className="text-2xl font-bold sm:text-4xl">
            Ready to start a conversation?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-primary-foreground/85 sm:text-base">
            Join with a username and password, or explore the workspace immediately with a demo account.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-full bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-background"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-[#c56540]"
            >
              Try Demo
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="space-y-1">
      <p className="text-2xl font-bold text-primary sm:text-3xl">{value}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}
