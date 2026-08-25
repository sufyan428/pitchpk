import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  DollarSign,
  Eye,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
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

  // One round trip for the whole dashboard instead of a waterfall of awaits.
  // The two role-specific queries are kept separate rather than selected with
  // a ternary inside Promise.all, which would collapse their result types.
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
          icon: <Sparkles />,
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
          label: 'Verification',
          value: profile.is_profile_completed ? 'Verified' : 'Pending',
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
            <Sparkles />
            {isPitcher ? 'Founder workspace' : 'Investor workspace'}
          </Badge>
        }
        title={`Welcome back, ${firstName}`}
        description={
          isPitcher
            ? 'Track who is looking at your pitches and pick up the conversations that matter.'
            : 'Review live deal flow and keep your diligence conversations moving.'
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
            title="Recent deal activity"
            description="Your latest private conversations."
            action={
              <Link
                href="/dashboard/rooms"
                className="text-xs font-bold text-primary hover:underline"
              >
                View all rooms
              </Link>
            }
          />

          {recentRooms.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent py-12"
              icon={<MessageSquare />}
              title="No conversations yet"
              description={
                isPitcher
                  ? 'Deal rooms open when a verified investor reaches out about one of your pitches.'
                  : 'Open a deal room from any pitch to start talking to the founder directly.'
              }
              action={
                <ButtonLink
                  href={isPitcher ? '/dashboard/my-pitches' : '/dashboard/browse'}
                  variant="outline"
                  size="sm"
                >
                  {isPitcher ? (
                    <>
                      <PlusCircle /> Manage pitches
                    </>
                  ) : (
                    <>
                      <Search /> Browse pitches
                    </>
                  )}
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
                      className="group flex items-center gap-3 px-6 py-4 transition-colors hover:bg-secondary/40"
                    >
                      <Avatar
                        name={counterpart?.full_name}
                        src={counterpart?.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold transition-colors group-hover:text-primary">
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
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Quick actions" />
            <div className="space-y-2.5 p-6 pt-4">
              {isPitcher ? (
                <>
                  <ButtonLink href="/dashboard/my-pitches/new" block size="sm">
                    <PlusCircle />
                    Create a pitch
                  </ButtonLink>
                  <ButtonLink
                    href="/dashboard/investors"
                    variant="outline"
                    block
                    size="sm"
                  >
                    <Briefcase />
                    Browse the investor network
                  </ButtonLink>
                  <ButtonLink
                    href="/dashboard/community"
                    variant="outline"
                    block
                    size="sm"
                  >
                    <Users />
                    Join the community
                  </ButtonLink>
                </>
              ) : (
                <>
                  <ButtonLink href="/dashboard/browse" block size="sm">
                    <Search />
                    Browse live pitches
                  </ButtonLink>
                  <ButtonLink
                    href="/dashboard/rooms"
                    variant="outline"
                    block
                    size="sm"
                  >
                    <MessageSquare />
                    Open deal rooms
                  </ButtonLink>
                  <ButtonLink
                    href="/dashboard/settings"
                    variant="outline"
                    block
                    size="sm"
                  >
                    <ShieldCheck />
                    Update investment thesis
                  </ButtonLink>
                </>
              )}
            </div>
          </Card>

          <Card className="bg-primary-soft/60 p-6">
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </div>
            <h3 className="font-display text-base font-bold">
              Confidential by default
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Deal rooms are private to the two parties, attachments are served
              through short-lived signed links, and investor-only pitches stay
              invisible to everyone else — enforced in the database, not just
              the interface.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
