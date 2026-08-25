'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

/**
 * Counts a unique viewer.
 *
 * The old page did `update pitches set views_count = views_count + 1` from the
 * browser, which RLS rejected for anyone but the owner (so the counter never
 * moved) and which would have been trivially inflatable if it had worked. The
 * RPC counts each viewer once, skips the owner, and owns the write.
 */
export function RecordPitchView({ pitchId }: { pitchId: string }) {
  const supabase = createClient();

  React.useEffect(() => {
    let cancelled = false;
    // Analytics must never block or break the page, so failures stay silent.
    void supabase.rpc('record_pitch_view', { p_pitch_id: pitchId }).then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, pitchId]);

  return null;
}

export function OpenDealRoomButton({ pitchId }: { pitchId: string }) {
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();
  const [loading, setLoading] = React.useState(false);

  async function openRoom() {
    setLoading(true);
    try {
      // Returns the existing room when there is one, so double clicks and
      // repeat visits cannot create duplicates.
      const { data, error } = await supabase.rpc('open_pitch_room', {
        p_pitch_id: pitchId,
      });
      if (error) throw error;
      router.push(`/dashboard/rooms/${data}`);
    } catch (error) {
      toast.error('Could not open the deal room', toUserMessage(error));
      setLoading(false);
    }
  }

  return (
    <Button block size="lg" loading={loading} onClick={openRoom}>
      {loading ? null : <MessageSquare />}
      Open deal room
    </Button>
  );
}
