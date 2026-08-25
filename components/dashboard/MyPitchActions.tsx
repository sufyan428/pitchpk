'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Settings, Trash2 } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { Button, ButtonLink } from '@/components/ui/button';
import { useConfirm } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';

/**
 * Row actions for a pitch the signed-in founder owns.
 *
 * Deleting cascades to deal rooms and messages, so it goes through a real
 * confirmation dialog that spells that out — the previous `window.confirm`
 * said only "Are you sure?" and could be suppressed by the browser.
 */
export default function MyPitchActions({
  pitchId,
  businessName,
  roomCount,
}: {
  pitchId: string;
  businessName: string;
  roomCount: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();
  const { confirm, dialog } = useConfirm();
  const [deleting, setDeleting] = React.useState(false);

  async function handleDelete() {
    const ok = await confirm({
      title: `Delete “${businessName}”?`,
      description:
        roomCount > 0
          ? `This permanently removes the pitch and the ${roomCount} deal ${
              roomCount === 1 ? 'room' : 'rooms'
            } opened on it, including every message. This cannot be undone.`
          : 'This permanently removes the pitch and its analytics. This cannot be undone.',
      confirmLabel: 'Delete pitch',
      destructive: true,
    });
    if (!ok) return;

    setDeleting(true);
    const { error } = await supabase.from('pitches').delete().eq('id', pitchId);

    if (error) {
      toast.error('Could not delete the pitch', toUserMessage(error));
      setDeleting(false);
      return;
    }

    toast.success('Pitch deleted');
    router.refresh();
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <ButtonLink
          href={`/dashboard/my-pitches/${pitchId}`}
          variant="outline"
          size="sm"
          className="flex-1"
        >
          <Settings />
          Manage
        </ButtonLink>
        <ButtonLink
          href={`/dashboard/browse/${pitchId}`}
          variant="ghost"
          size="icon-sm"
          aria-label={`Preview ${businessName} as investors see it`}
          title="Public preview"
        >
          <ExternalLink />
        </ButtonLink>
        <Button
          variant="ghost"
          size="icon-sm"
          loading={deleting}
          onClick={handleDelete}
          aria-label={`Delete ${businessName}`}
          title="Delete pitch"
          className="text-destructive hover:bg-destructive-soft"
        >
          {deleting ? null : <Trash2 />}
        </Button>
      </div>
      {dialog}
    </>
  );
}
