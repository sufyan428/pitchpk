import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Clock, MessageSquare, Search } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { ButtonLink } from '@/components/ui/button';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  PageHeader,
} from '@/components/ui/primitives';

export const metadata: Metadata = { title: 'Deal rooms' };

type SearchParams = Promise<{ status?: string }>;

type RoomRow = {
  id: string;
  status: string | null;
  created_at: string;
  pitch: { business_name: string; category: string } | null;
  investor: { full_name: string | null; avatar_url: string | null } | null;
  pitcher: { full_name: string | null; avatar_url: string | null } | null;
};

const FILTERS = ['all', 'active', 'closed'] as const;

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { status } = await searchParams;
  const activeFilter = FILTERS.includes(status as (typeof FILTERS)[number])
    ? (status as (typeof FILTERS)[number])
    : 'all';

  const supabase = await createClient();
  const { data: profileRows } = await supabase.rpc('my_profile');
  const profile = profileRows?.[0];
  if (!profile) return null;

  let query = supabase
    .from('pitch_rooms')
    .select(
      'id, status, created_at, pitch:pitches(business_name, category), investor:profiles!pitch_rooms_investor_id_fkey(full_name, avatar_url), pitcher:profiles!pitch_rooms_pitcher_id_fkey(full_name, avatar_url)',
    );

  if (activeFilter !== 'all') {
    query = query.eq('status', activeFilter);
  }

  // RLS already scopes this to rooms the viewer belongs to; the old code also
  // sent an `.or(investor_id.eq…,pitcher_id.eq…)` filter built from a
  // client-supplied id, which was redundant and easy to get wrong.
  const { data } = await query.order('created_at', { ascending: false });
  const rooms = (data ?? []) as unknown as RoomRow[];

  const isPitcher = profile.role === 'pitcher';

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title="Deal rooms"
        description="Private, one-to-one conversations between a founder and an investor."
        action={
          <div
            role="tablist"
            aria-label="Filter deal rooms"
            className="inline-flex items-center rounded-lg border border-border bg-secondary/50 p-1"
          >
            {FILTERS.map((filter) => (
              <Link
                key={filter}
                role="tab"
                aria-selected={activeFilter === filter}
                href={filter === 'all' ? '/dashboard/rooms' : `/dashboard/rooms?status=${filter}`}
                className={`rounded-md px-3.5 py-1.5 text-xs font-bold capitalize transition-colors ${
                  activeFilter === filter
                    ? 'bg-card text-foreground shadow-e1'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {filter}
              </Link>
            ))}
          </div>
        }
      />

      {rooms.length === 0 ? (
        <EmptyState
          icon={<MessageSquare />}
          title={
            activeFilter === 'all'
              ? 'No deal rooms yet'
              : `No ${activeFilter} deal rooms`
          }
          description={
            isPitcher
              ? 'A room opens automatically when a verified investor wants to discuss one of your pitches.'
              : 'Open a room from any pitch to start a private conversation with the founder.'
          }
          action={
            <ButtonLink
              href={isPitcher ? '/dashboard/my-pitches' : '/dashboard/browse'}
              variant="outline"
            >
              <Search />
              {isPitcher ? 'Manage my pitches' : 'Browse pitches'}
            </ButtonLink>
          }
        />
      ) : (
        <ul className="space-y-4">
          {rooms.map((room) => {
            const counterpart = isPitcher ? room.investor : room.pitcher;
            const closed = room.status === 'closed';
            return (
              <li key={room.id}>
                <Card interactive className="relative">
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Avatar
                        name={counterpart?.full_name}
                        src={counterpart?.avatar_url}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate font-display text-base font-bold">
                            <Link
                              href={`/dashboard/rooms/${room.id}`}
                              className="after:absolute after:inset-0"
                            >
                              {room.pitch?.business_name ?? 'Venture discussion'}
                            </Link>
                          </h2>
                          {room.pitch?.category ? (
                            <Badge tone="outline">{room.pitch.category}</Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {isPitcher ? 'Investor' : 'Founder'}:{' '}
                          <span className="font-semibold text-foreground">
                            {counterpart?.full_name ?? 'Partner'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border/60 pt-3 sm:border-0 sm:pt-0">
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3" />
                          <time dateTime={room.created_at}>
                            {new Date(room.created_at).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </time>
                        </span>
                        <Badge tone={closed ? 'neutral' : 'success'}>
                          {room.status ?? 'active'}
                        </Badge>
                      </div>
                      <ChevronRight className="size-5 text-muted-foreground" />
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
