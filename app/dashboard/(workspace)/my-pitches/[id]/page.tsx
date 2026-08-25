import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, DollarSign, Eye, MessageSquare, Percent } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { formatCompactCurrency } from '@/lib/format';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader, Stat } from '@/components/ui/primitives';
import PitchForm, {
  type PitchFormValues,
} from '@/components/dashboard/PitchForm';

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: 'Edit pitch' };

export default async function EditPitchPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const [{ data: pitch }, { count: roomCount }] = await Promise.all([
    supabase
      .from('pitches')
      .select('*')
      .eq('id', id)
      .eq('pitcher_id', user.id)
      .maybeSingle(),
    supabase
      .from('pitch_rooms')
      .select('id', { count: 'exact', head: true })
      .eq('pitch_id', id),
  ]);

  if (!pitch) notFound();

  const initialValues: PitchFormValues = {
    business_name: pitch.business_name,
    category: pitch.category,
    idea_type: pitch.idea_type === 'existing' ? 'existing' : 'new',
    description: pitch.description,
    problem_solved: pitch.problem_solved,
    potential_growth: pitch.potential_growth,
    investor_ask: pitch.investor_ask,
    why_us: pitch.why_us,
    team_type: pitch.team_type === 'team' ? 'team' : 'individual',
    team_details: pitch.team_details ?? '',
    current_status: pitch.current_status ?? 'full_time_founder',
    traction_details: pitch.traction_details ?? '',
    revenue_model: pitch.revenue_model ?? '',
    funding_amount: String(pitch.funding_amount ?? ''),
    equity_offered: String(pitch.equity_offered ?? ''),
    website_url: pitch.website_url ?? '',
    visibility: pitch.visibility === 'investors_only' ? 'investors_only' : 'public',
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/my-pitches"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to my pitches
      </Link>

      <PageHeader
        title={pitch.business_name}
        description="Edit the deal and see how it is performing."
        action={
          <ButtonLink
            href={`/dashboard/browse/${pitch.id}`}
            variant="outline"
            size="sm"
          >
            <Eye />
            Investor preview
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Unique viewers"
          value={pitch.views_count ?? 0}
          icon={<Eye />}
        />
        <Stat
          label="Deal rooms"
          value={roomCount ?? 0}
          icon={<MessageSquare />}
          tone="accent"
        />
        <Stat
          label="Ask"
          value={formatCompactCurrency(pitch.funding_amount)}
          icon={<DollarSign />}
        />
        <Stat
          label="Equity"
          value={`${pitch.equity_offered}%`}
          icon={<Percent />}
          tone="accent"
        />
      </div>

      <PitchForm mode="edit" pitchId={pitch.id} initialValues={initialValues} />
    </div>
  );
}
