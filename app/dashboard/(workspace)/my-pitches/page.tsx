import type { Metadata } from 'next';
import { Eye, EyeOff, MessageSquare, Plus, TrendingUp } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';
import { ButtonLink } from '@/components/ui/button';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui/primitives';
import MyPitchActions from '@/components/dashboard/MyPitchActions';

export const metadata: Metadata = { title: 'My pitches' };

export default async function MyPitchesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: pitches }, { data: rooms }] = await Promise.all([
    supabase
      .from('pitches')
      .select(
        'id, business_name, category, description, funding_amount, equity_offered, visibility, status, views_count, created_at',
      )
      .eq('pitcher_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('pitch_rooms').select('pitch_id').eq('pitcher_id', user.id),
  ]);

  const roomCounts = new Map<string, number>();
  for (const room of rooms ?? []) {
    roomCounts.set(room.pitch_id, (roomCounts.get(room.pitch_id) ?? 0) + 1);
  }

  const list = pitches ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My pitches"
        description="Manage your active startup pitches and investor visibility."
        action={
          <ButtonLink href="/dashboard/my-pitches/new" size="sm">
            <Plus /> New pitch
          </ButtonLink>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<TrendingUp />}
          title="No pitches yet"
          description="Publish your first startup pitch so investors can reach out in a private room."
          action={
            <ButtonLink href="/dashboard/my-pitches/new" size="md">
              <Plus /> Create your first pitch
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((pitch) => {
            const roomCount = roomCounts.get(pitch.id) ?? 0;
            return (
              <Card key={pitch.id} className="flex flex-col p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <Badge tone="primary">{pitch.category}</Badge>
                  <Badge
                    tone={pitch.visibility === 'public' ? 'neutral' : 'accent'}
                  >
                    {pitch.visibility === 'public' ? <Eye /> : <EyeOff />}
                    {pitch.visibility === 'public' ? 'Public' : 'Investors only'}
                  </Badge>
                </div>

                <h2 className="text-lg font-bold">{pitch.business_name}</h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {pitch.description}
                </p>

                <dl className="my-5 grid grid-cols-3 gap-3 rounded-xl bg-secondary p-3.5">
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Ask
                    </dt>
                    <dd className="text-sm font-bold text-primary">
                      {formatCurrency(pitch.funding_amount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Equity
                    </dt>
                    <dd className="text-sm font-bold text-accent">
                      {pitch.equity_offered}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Views
                    </dt>
                    <dd className="text-sm font-bold tabular-nums">
                      {pitch.views_count ?? 0}
                    </dd>
                  </div>
                </dl>

                {roomCount > 0 ? (
                  <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <MessageSquare className="size-3.5" />
                    {roomCount} investor {roomCount === 1 ? 'room' : 'rooms'} open
                  </p>
                ) : null}

                <MyPitchActions
                  pitchId={pitch.id}
                  businessName={pitch.business_name}
                  roomCount={roomCount}
                />
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
