import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import ChatRoom, {
  type ChatMessage,
  type Meeting,
  type RoomDetail,
} from '@/components/dashboard/ChatRoom';

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: 'Deal room' };

export default async function RoomPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();

  // RLS restricts every one of these to rooms the viewer belongs to, so a
  // stranger guessing a room id gets the same 404 as a non-existent room.
  const [roomResult, messagesResult, meetingsResult] = await Promise.all([
    supabase
      .from('pitch_rooms')
      .select(
        'id, pitch_id, investor_id, pitcher_id, status, closed_at, pitch:pitches(id, business_name, category), investor:profiles!pitch_rooms_investor_id_fkey(id, full_name, avatar_url), pitcher:profiles!pitch_rooms_pitcher_id_fkey(id, full_name, avatar_url)',
      )
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('messages')
      .select('id, room_id, sender_id, content, media_url, media_type, created_at')
      .eq('room_id', id)
      .order('created_at', { ascending: true })
      .limit(500),
    supabase
      .from('scheduled_meetings')
      .select('id, meeting_time, agenda, status')
      .eq('room_id', id)
      .order('meeting_time', { ascending: true }),
  ]);

  const room = roomResult.data as unknown as RoomDetail | null;
  if (!room) notFound();

  return (
    <ChatRoom
      room={room}
      initialMessages={(messagesResult.data ?? []) as ChatMessage[]}
      initialMeetings={(meetingsResult.data ?? []) as Meeting[]}
    />
  );
}
