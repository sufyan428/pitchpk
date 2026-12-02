'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { format, isToday, isYesterday } from 'date-fns';
import {
  ArrowLeft,
  CalendarClock,
  CalendarPlus,
  Download,
  FileText,
  Loader2,
  Lock,
  Paperclip,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useSession } from '@/components/providers/session-provider';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { Modal, useConfirm } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui/primitives';

const CHAT_BUCKET = 'chat-media';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const SIGNED_URL_TTL_SECONDS = 60 * 60;

type Party = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
};

export type RoomDetail = {
  id: string;
  pitch_id: string;
  investor_id: string;
  pitcher_id: string;
  status: string | null;
  closed_at: string | null;
  pitch: { id: string; business_name: string; category: string } | null;
  investor: Party | null;
  pitcher: Party | null;
};

export type ChatMessage = {
  id: string;
  room_id: string;
  sender_id: string;
  content: string | null;
  media_url: string | null;
  media_type: string | null;
  created_at: string;
  /** Present only while an optimistic message is still in flight. */
  pending?: boolean;
  failed?: boolean;
};

export type Meeting = {
  id: string;
  meeting_time: string;
  agenda: string | null;
  status: string | null;
};

function dayLabel(iso: string) {
  const date = new Date(iso);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, d MMMM yyyy');
}

export default function ChatRoom({
  room: initialRoom,
  initialMessages,
  initialMeetings,
}: {
  room: RoomDetail;
  initialMessages: ChatMessage[];
  initialMeetings: Meeting[];
}) {
  const supabase = createClient();
  const toast = useToast();
  const { profile } = useSession();
  const { confirm, dialog } = useConfirm();

  const [room, setRoom] = React.useState(initialRoom);
  const [messages, setMessages] = React.useState<ChatMessage[]>(initialMessages);
  const [meetings, setMeetings] = React.useState(initialMeetings);
  const [draft, setDraft] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [scheduleOpen, setScheduleOpen] = React.useState(false);
  const [signedUrls, setSignedUrls] = React.useState<Record<string, string>>({});

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isClosed = room.status === 'closed';
  const isInvestor = profile.id === room.investor_id;
  const counterpart = isInvestor ? room.pitcher : room.investor;
  const counterpartRole = isInvestor ? 'Founder' : 'Investor';

  /* ---------------------------------------------------------------- realtime */

  React.useEffect(() => {
    const channel = supabase
      .channel(`pitch-room:${room.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          setMessages((current) => {
            // Replace our own optimistic copy rather than showing it twice.
            const withoutOptimistic = current.filter(
              (message) =>
                !(
                  message.pending &&
                  message.sender_id === incoming.sender_id &&
                  message.content === incoming.content
                ),
            );
            if (withoutOptimistic.some((m) => m.id === incoming.id)) {
              return withoutOptimistic;
            }
            return [...withoutOptimistic, incoming];
          });
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pitch_rooms',
          filter: `id=eq.${room.id}`,
        },
        (payload) => {
          const next = payload.new as { status: string | null; closed_at: string | null };
          setRoom((current) => ({ ...current, ...next }));
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, room.id]);

  /* ------------------------------------------------------------- attachments */

  // Deal-room files are private, so each attachment needs a short-lived signed
  // link. The previous implementation called getPublicUrl() on a private
  // bucket, which produced URLs that always 400'd.
  React.useEffect(() => {
    const paths = messages
      .map((message) => message.media_url)
      .filter((path): path is string => Boolean(path) && !signedUrls[path!]);

    if (paths.length === 0) return;
    let cancelled = false;

    void supabase.storage
      .from(CHAT_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS)
      .then(({ data }) => {
        if (cancelled || !data) return;
        setSignedUrls((current) => {
          const next = { ...current };
          data.forEach((entry, index) => {
            if (entry.signedUrl) next[paths[index]!] = entry.signedUrl;
          });
          return next;
        });
      });

    return () => {
      cancelled = true;
    };
  }, [messages, supabase, signedUrls]);

  /* ----------------------------------------------------------------- scroll */

  React.useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages]);

  /* ------------------------------------------------------------------ send */

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending || isClosed) return;

    const optimisticId = `pending-${Date.now()}`;
    setDraft('');
    setSending(true);
    setMessages((current) => [
      ...current,
      {
        id: optimisticId,
        room_id: room.id,
        sender_id: profile.id,
        content,
        media_url: null,
        media_type: null,
        created_at: new Date().toISOString(),
        pending: true,
      },
    ]);

    const { error } = await supabase.from('messages').insert({
      room_id: room.id,
      sender_id: profile.id,
      content,
    });

    if (error) {
      // Keep the failed bubble visible and give the text back to the composer
      // rather than dropping what the user wrote.
      setMessages((current) =>
        current.map((message) =>
          message.id === optimisticId
            ? { ...message, pending: false, failed: true }
            : message,
        ),
      );
      setDraft(content);
      toast.error('Message not sent', toUserMessage(error));
    }

    setSending(false);
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error('File too large', 'Attachments must be 10 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? 'bin';
      // Storage policy authorises on the first path segment, so the room id
      // must lead. crypto.randomUUID avoids collisions between parallel uploads.
      const path = `${room.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(CHAT_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from('messages').insert({
        room_id: room.id,
        sender_id: profile.id,
        content: file.name,
        media_url: path,
        media_type: file.type.startsWith('image/') ? 'image' : 'file',
      });
      if (insertError) throw insertError;

      toast.success('Attachment shared');
    } catch (error) {
      toast.error('Upload failed', toUserMessage(error));
    } finally {
      setUploading(false);
    }
  }

  async function closeRoom() {
    const ok = await confirm({
      title: 'Close this deal room?',
      description:
        'The conversation is archived and neither side can send further messages. This cannot be reopened.',
      confirmLabel: 'Close room',
      destructive: true,
    });
    if (!ok) return;

    const { error } = await supabase
      .from('pitch_rooms')
      .update({ status: 'closed', closed_at: new Date().toISOString() })
      .eq('id', room.id);

    if (error) {
      toast.error('Could not close the room', toUserMessage(error));
      return;
    }
    setRoom((current) => ({ ...current, status: 'closed' }));
    toast.success('Deal room closed');
  }

  /* --------------------------------------------------------------- grouping */

  const grouped = React.useMemo(() => {
    const groups: { day: string; items: ChatMessage[] }[] = [];
    for (const message of messages) {
      const day = dayLabel(message.created_at);
      const last = groups[groups.length - 1];
      if (last?.day === day) last.items.push(message);
      else groups.push({ day, items: [message] });
    }
    return groups;
  }, [messages]);

  const upcomingMeetings = meetings.filter(
    (meeting) =>
      meeting.status !== 'cancelled' && new Date(meeting.meeting_time) > new Date(),
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-4xl flex-col gap-4 md:h-[calc(100dvh-9rem)]">
      <Link
        href="/dashboard/rooms"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All deal rooms
      </Link>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              name={counterpart?.full_name}
              src={counterpart?.avatar_url}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-sm font-bold sm:text-base">
                  {counterpart?.full_name ?? 'Counterpart'}
                </h1>
                <Badge tone={isInvestor ? 'primary' : 'accent'}>
                  {counterpartRole}
                </Badge>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {room.pitch ? (
                  <>
                    {room.pitch.business_name} ·{' '}
                    <Link
                      href={`/dashboard/browse/${room.pitch_id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      View pitch
                    </Link>
                  </>
                ) : (
                  'Venture discussion'
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isClosed ? (
              <Badge tone="neutral">
                <Lock />
                Closed
              </Badge>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setScheduleOpen(true)}
                >
                  <CalendarPlus />
                  <span className="hidden sm:inline">Schedule</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={closeRoom}
                  aria-label="Close deal room"
                  title="Close deal room"
                  className="text-destructive hover:bg-destructive-soft"
                >
                  <X />
                </Button>
              </>
            )}
          </div>
        </div>

        {upcomingMeetings.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/70 bg-accent-soft px-4 py-2.5 text-xs text-accent sm:px-5">
            <CalendarClock className="size-4 shrink-0" />
            <span className="font-bold">
              {format(
                new Date(upcomingMeetings[0]!.meeting_time),
                "EEE d MMM 'at' h:mm a",
              )}
            </span>
            {upcomingMeetings[0]!.agenda ? (
              <span className="truncate opacity-90">
                : {upcomingMeetings[0]!.agenda}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Messages */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-background/40 px-4 py-5 sm:px-5"
        >
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-secondary/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              Private to you and {counterpart?.full_name ?? 'your counterpart'}
            </span>
          </div>

          {messages.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent"
              title="No messages yet"
              description={
                isInvestor
                  ? 'Introduce yourself and ask the founder your first diligence question.'
                  : 'An investor opened this room. Say hello and answer their questions.'
              }
            />
          ) : (
            grouped.map((group) => (
              <div key={group.day} className="space-y-3">
                <div className="flex justify-center">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {group.day}
                  </span>
                </div>

                <AnimatePresence initial={false}>
                  {group.items.map((message) => {
                    const mine = message.sender_id === profile.id;
                    const signed = message.media_url
                      ? signedUrls[message.media_url]
                      : undefined;

                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          'flex',
                          mine ? 'justify-end' : 'justify-start',
                        )}
                      >
                        <div
                          className={cn(
                            'max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed shadow-e1 sm:max-w-[70%]',
                            mine
                              ? 'rounded-br-sm bg-primary text-primary-foreground'
                              : 'rounded-bl-sm border border-border bg-card',
                            message.pending && 'opacity-60',
                            message.failed &&
                              'border border-destructive/40 bg-destructive-soft text-destructive',
                          )}
                        >
                          {message.media_type === 'image' && signed ? (
                            <a
                              href={signed}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mb-2 block overflow-hidden rounded-lg"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={signed}
                                alt={message.content ?? 'Shared image'}
                                className="max-h-72 w-full object-cover"
                              />
                            </a>
                          ) : null}

                          {message.content ? (
                            <p className="whitespace-pre-wrap break-words">
                              {message.content}
                            </p>
                          ) : null}

                          {message.media_url && message.media_type !== 'image' ? (
                            signed ? (
                              <a
                                href={signed}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                  'mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-bold underline-offset-2 hover:underline',
                                  mine ? 'bg-black/15' : 'bg-secondary',
                                )}
                              >
                                <Download className="size-3.5" />
                                Download
                              </a>
                            ) : (
                              <span className="mt-2 inline-flex items-center gap-1.5 text-xs opacity-70">
                                <FileText className="size-3.5" />
                                Preparing link…
                              </span>
                            )
                          ) : null}

                          <p
                            className={cn(
                              'mt-1 text-right text-[10px] font-medium tabular-nums',
                              mine
                                ? 'text-primary-foreground/70'
                                : 'text-muted-foreground',
                              message.failed && 'text-destructive',
                            )}
                          >
                            {message.failed
                              ? 'Not delivered'
                              : message.pending
                                ? 'Sending…'
                                : format(new Date(message.created_at), 'h:mm a')}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>

        {/* Composer */}
        {isClosed ? (
          <div className="border-t border-border bg-secondary/40 px-4 py-4 text-center text-xs font-medium text-muted-foreground">
            This deal room is closed
            {room.closed_at
              ? ` (archived ${format(new Date(room.closed_at), 'd MMM yyyy')})`
              : ''}
            .
          </div>
        ) : (
          <form
            onSubmit={sendMessage}
            className="flex items-end gap-2 border-t border-border bg-card px-3 py-3 sm:px-4"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="sr-only"
              onChange={handleFile}
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              loading={uploading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach a file"
              title="Attach a file (max 10 MB)"
            >
              {uploading ? null : <Paperclip />}
            </Button>

            <label htmlFor="chat-composer" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-composer"
              rows={1}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // Enter sends, Shift+Enter adds a line — the convention every
                // messaging app uses.
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage(event as unknown as React.FormEvent);
                }
              }}
              placeholder="Write a message…"
              maxLength={4000}
              className="max-h-32 min-h-11 flex-1 resize-none rounded-lg border border-border bg-input px-3.5 py-3 text-sm placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card focus:outline-none focus:ring-4 focus:ring-ring/15"
            />

            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim() || sending}
              aria-label="Send message"
            >
              {sending ? <Loader2 className="animate-spin" /> : <Send />}
            </Button>
          </form>
        )}
      </Card>

      <ScheduleMeetingModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        roomId={room.id}
        onScheduled={(meeting) => setMeetings((current) => [...current, meeting])}
      />

      {dialog}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function ScheduleMeetingModal({
  open,
  onClose,
  roomId,
  onScheduled,
}: {
  open: boolean;
  onClose: () => void;
  roomId: string;
  onScheduled: (meeting: Meeting) => void;
}) {
  const supabase = createClient();
  const toast = useToast();
  const [date, setDate] = React.useState('');
  const [time, setTime] = React.useState('14:00');
  const [agenda, setAgenda] = React.useState('Initial pitch and diligence review');
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!date) {
      setError('Pick a date.');
      return;
    }

    const meetingTime = new Date(`${date}T${time}:00`);
    if (Number.isNaN(meetingTime.getTime())) {
      setError('That date and time is not valid.');
      return;
    }
    if (meetingTime <= new Date()) {
      setError('Pick a time in the future.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      // The RPC lets either party propose a time and resolves the investor of
      // record server-side; the old direct insert only worked for investors and
      // failed silently for founders.
      const { data, error: rpcError } = await supabase.rpc('schedule_meeting', {
        p_room_id: roomId,
        p_meeting_time: meetingTime.toISOString(),
        p_agenda: agenda.trim(),
      });
      if (rpcError) throw rpcError;

      // Post it into the conversation so both sides see it in context.
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('messages').insert({
          room_id: roomId,
          sender_id: user.id,
          content: `📅 Meeting proposed for ${format(meetingTime, "EEEE d MMMM 'at' h:mm a")}${
            agenda.trim() ? `\nAgenda: ${agenda.trim()}` : ''
          }`,
        });
      }

      onScheduled({
        id: String(data),
        meeting_time: meetingTime.toISOString(),
        agenda: agenda.trim() || null,
        status: 'scheduled',
      });
      toast.success('Meeting scheduled');
      setDate('');
      onClose();
    } catch (caught) {
      const message = toUserMessage(caught);
      setError(message);
      toast.error('Could not schedule', message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule a meeting"
      description="Both sides see the time in this room."
      icon={<CalendarPlus />}
      footer={
        <>
          <Button variant="outline" block onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            block
            loading={saving}
            onClick={(event) => void submit(event as unknown as React.FormEvent)}
          >
            Confirm
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date" required error={error ?? undefined}>
            <Input
              type="date"
              min={todayIso}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
          <Field label="Time">
            <Input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </Field>
        </div>

        <Field label="Agenda" hint="Optional, but it sets expectations.">
          <Textarea
            rows={3}
            value={agenda}
            maxLength={300}
            onChange={(event) => setAgenda(event.target.value)}
            placeholder="Financial projections, team background, go-to-market…"
          />
        </Field>

        <p className="text-xs text-muted-foreground">
          Times use your device timezone. Share a Meet, Zoom or Teams link in the
          chat once confirmed.
        </p>
      </form>
    </Modal>
  );
}

export function ChatRoomSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-[70dvh] w-full" />
    </div>
  );
}
