import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Briefcase,
  CalendarClock,
  DollarSign,
  Eye,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { formatCompactCurrency, formatCompactNumber } from '@/lib/format';
import { ButtonLink } from '@/components/ui/button';
import {
  Avatar,
  Badge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  Stat,
} from '@/components/ui/primitives';

export const metadata: Metadata = { title: 'Overview' };

type RecentRoom = {
  id: string;
  created_at: string;
  status: string | null;
  pitch: { business_name: string } | null;
  investor: { full_name: string | null; avatar_url: string | null } | null;
  pitcher: { full_name: string | null; avatar_url: string | null } | null;
};

export default async function DashboardOverviewPage() {
  const supabase = await createClient();

  const { data } = await supabase.rpc('my_profile');
  const profile = data?.[0];
  if (!profile) return null;

  const isPitcher = profile.role === 'pitcher';
  const memberColumn = isPitcher ? 'pitcher_id' : 'investor_id';

  const [
    myPitchesResult,
    livePitchCountResult,
    activeRoomsResult,
    recentRoomsResult,
    upcomingMeetingsResult,
  ] = await Promise.all([
    isPitcher
      ? supabase
          .from('pitches')
          .select('id, funding_amount, views_count')
          .eq('pitcher_id', profile.id)
      : Promise.resolve({ data: null }),
    isPitcher
      ? Promise.resolve({ count: 0 })
      : supabase
          .from('pitches')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'published'),
    supabase
      .from('pitch_rooms')
      .select('id', { count: 'exact', head: true })
      .eq(memberColumn, profile.id)
      .eq('status', 'active'),
    supabase
      .from('pitch_rooms')
      .select(
        'id, created_at, status, pitch:pitches(business_name), investor:profiles!pitch_rooms_investor_id_fkey(full_name, avatar_url), pitcher:profiles!pitch_rooms_pitcher_id_fkey(full_name, avatar_url)',
      )
      .eq(memberColumn, profile.id)
      .order('created_at', { ascending: false })
      .limit(4),
    isPitcher
      ? Promise.resolve({ count: 0 })
      : supabase
          .from('scheduled_meetings')
          .select('id', { count: 'exact', head: true })
          .eq('investor_id', profile.id)
          .eq('status', 'scheduled')
          .gte('meeting_time', new Date().toISOString()),
  ]);

  const activeRooms = activeRoomsResult.count ?? 0;
  const recentRooms = (recentRoomsResult.data ?? []) as unknown as RecentRoom[];
  const myPitches = myPitchesResult.data ?? [];
  const totalViews = myPitches.reduce(
    (sum, pitch) => sum + (pitch.views_count ?? 0),
    0,
  );
  const fundingTarget = myPitches.reduce(
    (sum, pitch) => sum + Number(pitch.funding_amount ?? 0),
    0,
  );

  const stats = isPitcher
    ? [
        {
          label: 'Published pitches',
          value: formatCompactNumber(myPitches.length),
          icon: <TrendingUp />,
        },
        {
          label: 'Unique viewers',
          value: formatCompactNumber(totalViews),
          icon: <Eye />,
        },
        {
          label: 'Active deal rooms',
          value: formatCompactNumber(activeRooms),
          icon: <MessageSquare />,
          tone: 'accent' as const,
        },
        {
          label: 'Total ask',
          value: formatCompactCurrency(fundingTarget),
          icon: <DollarSign />,
          tone: 'accent' as const,
        },
      ]
    : [
        {
          label: 'Live opportunities',
          value: formatCompactNumber(livePitchCountResult.count ?? 0),
          icon: <TrendingUp />,
        },
        {
          label: 'Active deal rooms',
          value: formatCompactNumber(activeRooms),
          icon: <MessageSquare />,
        },
        {
          label: 'Upcoming meetings',
          value: formatCompactNumber(upcomingMeetingsResult.count ?? 0),
          icon: <CalendarClock />,
          tone: 'accent' as const,
        },
        {
          label: 'Profile status',
          value: profile.is_profile_completed ? 'Verified' : 'Active',
          icon: <ShieldCheck />,
          tone: 'accent' as const,
        },
      ];

  const firstName = profile.full_name?.trim().split(/\s+/)[0] ?? 'there';

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Badge tone={isPitcher ? 'primary' : 'accent'}>
            {isPitcher ? 'Founder' : 'Investor'}
          </Badge>
        }
        title={`Welcome back, ${firstName}`}
        description={
          isPitcher
            ? 'Track pitch interest and continue private investor conversations.'
            : 'Review active pitches and manage your deal rooms.'
        }
        action={
          isPitcher ? (
            <ButtonLink href="/dashboard/my-pitches/new" size="sm">
              <Plus /> New pitch
            </ButtonLink>
          ) : (
            <ButtonLink href="/dashboard/browse" size="sm">
              Browse deals
            </ButtonLink>
          )
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent deal rooms"
            description="Your latest private conversations."
            action={
              <Link
                href="/dashboard/rooms"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all
              </Link>
            }
          />

          {recentRooms.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent py-12"
              icon={<MessageSquare />}
              title="No deal rooms yet"
              description={
                isPitcher
                  ? 'Rooms appear here when an investor reaches out about your pitch.'
                  : 'Open any pitch to start a private conversation with its founder.'
              }
              action={
                <ButtonLink
                  href={isPitcher ? '/dashboard/my-pitches' : '/dashboard/browse'}
                  variant="outline"
                  size="sm"
                >
                  {isPitcher ? 'Manage pitches' : 'Browse pitches'}
                </ButtonLink>
              }
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {recentRooms.map((room) => {
                const counterpart = isPitcher ? room.investor : room.pitcher;
                return (
                  <li key={room.id}>
                    <Link
                      href={`/dashboard/rooms/${room.id}`}
                      className="group flex items-center gap-3 px-6 py-4 transition-colors hover:bg-secondary/60"
                    >
                      <Avatar
                        name={counterpart?.full_name}
                        src={counterpart?.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold group-hover:text-primary">
                          {room.pitch?.business_name ?? 'Venture discussion'}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          with {counterpart?.full_name ?? 'Partner'}
                        </p>
                      </div>
                      <Badge
                        tone={room.status === 'closed' ? 'neutral' : 'success'}
                      >
                        {room.status ?? 'active'}
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Quick links" />
          <div className="space-y-2.5 p-5">
            {isPitcher ? (
              <>
                <ButtonLink href="/dashboard/my-pitches/new" block size="sm">
                  <Plus /> Create a pitch
                </ButtonLink>
                <ButtonLink
                  href="/dashboard/investors"
                  variant="outline"
                  block
                  size="sm"
                >
                  <Briefcase /> Investor directory
                </ButtonLink>
                <ButtonLink
                  href="/dashboard/community"
                  variant="outline"
                  block
                  size="sm"
                >
                  Community feed
                </ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink href="/dashboard/browse" block size="sm">
                  <Search /> Browse live pitches
                </ButtonLink>
                <ButtonLink
                  href="/dashboard/rooms"
                  variant="outline"
                  block
                  size="sm"
                >
                  <MessageSquare /> Deal rooms
                </ButtonLink>
                <ButtonLink
                  href="/dashboard/settings"
                  variant="outline"
                  block
                  size="sm"
                >
                  Update preferences
                </ButtonLink>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
