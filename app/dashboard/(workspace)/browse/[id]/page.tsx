import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  DollarSign,
  Eye,
  Globe,
  Lightbulb,
  Percent,
  Settings,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';
import { ButtonLink } from '@/components/ui/button';
import { Avatar, Badge, Card } from '@/components/ui/primitives';
import {
  OpenDealRoomButton,
  RecordPitchView,
} from '@/components/dashboard/PitchActions';

type Params = Promise<{ id: string }>;

type PitchDetail = {
  id: string;
  pitcher_id: string;
  business_name: string;
  category: string;
  description: string;
  problem_solved: string;
  potential_growth: string;
  investor_ask: string;
  why_us: string;
  idea_type: string;
  team_type: string;
  team_details: string | null;
  current_status: string | null;
  traction_details: string | null;
  revenue_model: string | null;
  funding_amount: number;
  equity_offered: number;
  website_url: string | null;
  visibility: string | null;
  views_count: number | null;
  created_at: string;
  founder: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    bio: string | null;
  } | null;
};

async function loadPitch(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('pitches')
    .select(
      '*, founder:profiles!pitches_pitcher_id_fkey(id, full_name, avatar_url, bio)',
    )
    .eq('id', id)
    .maybeSingle();
  return data as unknown as PitchDetail | null;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const pitch = await loadPitch(id);
  if (!pitch) return { title: 'Pitch not found' };
  return {
    title: pitch.business_name,
    description: pitch.description.slice(0, 155),
  };
}

const COMMITMENT_LABELS: Record<string, string> = {
  full_time_founder: 'Full-time founder',
  working_professional: 'Working professional',
  student: 'Student / researcher',
};

export default async function PitchDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();

  const [pitch, profileResult] = await Promise.all([
    loadPitch(id),
    supabase.rpc('my_profile'),
  ]);

  // RLS returns nothing for a pitch the viewer may not see, which is exactly
  // the same outcome as a pitch that does not exist. Do not distinguish them.
  if (!pitch) notFound();

  const viewer = profileResult.data?.[0];
  const isOwner = viewer?.id === pitch.pitcher_id;
  const canOpenRoom =
    !isOwner && viewer?.role === 'investor' && viewer.is_profile_completed;

  const sections = [
    {
      title: 'The vision',
      body: pitch.description,
      icon: <Lightbulb className="size-5" />,
    },
    {
      title: 'Problem being solved',
      body: pitch.problem_solved,
      icon: <AlertCircle className="size-5" />,
    },
    {
      title: 'Growth potential',
      body: pitch.potential_growth,
      icon: <TrendingUp className="size-5" />,
    },
    {
      title: 'What the capital is for',
      body: pitch.investor_ask,
      icon: <DollarSign className="size-5" />,
    },
    {
      title: 'Why invest in us',
      body: pitch.why_us,
      icon: <CheckCircle2 className="size-5" />,
    },
    {
      title: 'Traction so far',
      body: pitch.traction_details,
      icon: <TrendingUp className="size-5" />,
    },
    {
      title: 'Revenue model',
      body: pitch.revenue_model,
      icon: <DollarSign className="size-5" />,
    },
    {
      title: 'The team',
      body: pitch.team_details,
      icon: <Users className="size-5" />,
    },
  ].filter((section) => Boolean(section.body?.trim()));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <RecordPitchView pitchId={pitch.id} />

      <Link
        href="/dashboard/browse"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to browse
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="primary">{pitch.category}</Badge>
                  <Badge tone="outline">
                    {pitch.idea_type === 'new'
                      ? 'New concept'
                      : 'Existing traction'}
                  </Badge>
                  {pitch.visibility === 'investors_only' ? (
                    <Badge tone="accent">Investors only</Badge>
                  ) : null}
                </div>
                <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
                  {pitch.business_name}
                </h1>
              </div>
              <dl className="text-xs text-muted-foreground sm:text-right">
                <dt className="font-bold uppercase tracking-wider">Published</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {new Date(pitch.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </dd>
              </dl>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-border/70 bg-secondary/40 p-5 sm:grid-cols-4">
              <DetailItem
                icon={<DollarSign className="size-4" />}
                label="Funding ask"
                value={formatCurrency(pitch.funding_amount)}
              />
              <DetailItem
                icon={<Percent className="size-4" />}
                label="Equity offered"
                value={`${pitch.equity_offered}%`}
              />
              <DetailItem
                icon={<Tag className="size-4" />}
                label="Stage"
                value={pitch.idea_type === 'new' ? 'Pre-seed' : 'Revenue'}
              />
              <DetailItem
                icon={<Users className="size-4" />}
                label="Team"
                value={pitch.team_type === 'team' ? 'Co-founders' : 'Solo founder'}
              />
            </dl>

            <div className="mt-8 space-y-8">
              {sections.map((section) => (
                <section key={section.title} className="space-y-3">
                  <h2 className="flex items-center gap-2 border-b border-border/70 pb-2 text-sm font-bold uppercase tracking-wider">
                    <span className="text-primary">{section.icon}</span>
                    {section.title}
                  </h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="space-y-5 p-6 lg:sticky lg:top-24">
            <h2 className="border-b border-border/70 pb-3 font-display text-base font-bold">
              Founder
            </h2>

            <div className="flex items-center gap-3">
              <Avatar
                name={pitch.founder?.full_name}
                src={pitch.founder?.avatar_url}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate font-bold">
                  {pitch.founder?.full_name ?? 'Founder'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {COMMITMENT_LABELS[pitch.current_status ?? ''] ?? 'Founder'}
                </p>
              </div>
            </div>

            {pitch.founder?.bio ? (
              <p className="rounded-lg border border-border/60 bg-secondary/40 p-3.5 text-xs italic leading-relaxed text-muted-foreground">
                “{pitch.founder.bio}”
              </p>
            ) : null}

            {isOwner ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">
                  <Eye className="size-4" />
                  {pitch.views_count ?? 0} unique{' '}
                  {pitch.views_count === 1 ? 'viewer' : 'viewers'}
                </div>
                <ButtonLink
                  href={`/dashboard/my-pitches/${pitch.id}`}
                  block
                  size="lg"
                >
                  <Settings />
                  Manage this pitch
                </ButtonLink>
              </div>
            ) : canOpenRoom ? (
              <OpenDealRoomButton pitchId={pitch.id} />
            ) : viewer?.role === 'investor' ? (
              <div className="space-y-3">
                <p className="rounded-lg border border-accent/25 bg-accent-soft p-3.5 text-xs leading-relaxed text-accent">
                  Complete your investor verification to contact founders
                  directly.
                </p>
                <ButtonLink href="/dashboard/complete-profile" block>
                  Complete verification
                </ButtonLink>
              </div>
            ) : (
              <p className="rounded-lg border border-border/60 bg-secondary/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
                Deal rooms are opened by verified investors. Founders can reply
                once a room is open.
              </p>
            )}

            {pitch.website_url ? (
              <a
                href={pitch.website_url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/60 px-4 py-2.5 text-xs font-bold transition-colors hover:bg-secondary"
              >
                <Globe className="size-4" />
                Visit website
              </a>
            ) : null}
          </Card>
        </aside>
      </div>
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="font-display text-base font-bold text-primary sm:text-lg">
        {value}
      </dd>
    </div>
  );
}
