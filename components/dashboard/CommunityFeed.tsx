'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { formatDistanceToNowStrict } from 'date-fns';
import { Heart, MessageSquareText, Send, Trash2 } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { useSession } from '@/components/providers/session-provider';
import { Button } from '@/components/ui/button';
import { CharCount, Textarea } from '@/components/ui/field';
import { useConfirm } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Avatar, Badge, Card, EmptyState } from '@/components/ui/primitives';

const MAX_POST_LENGTH = 2000;

/**
 * The database clock can sit a fraction ahead of the browser clock, which
 * made a just-published post read "in 1 second". Clamp to now so a timestamp
 * never renders in the future.
 */
function timeAgo(iso: string) {
  const at = Math.min(new Date(iso).getTime(), Date.now());
  return formatDistanceToNowStrict(at, { addSuffix: true });
}

export type FeedPost = {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  likes_count: number;
  liked_by_me: boolean;
  author: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    role: string;
  } | null;
};

export default function CommunityFeed({
  initialPosts,
}: {
  initialPosts: FeedPost[];
}) {
  const supabase = createClient();
  const toast = useToast();
  const { profile } = useSession();
  const { confirm, dialog } = useConfirm();

  const [posts, setPosts] = React.useState(initialPosts);
  const [draft, setDraft] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  /* New posts from other members arrive live. */
  React.useEffect(() => {
    const channel = supabase
      .channel('community-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'community_posts' },
        async (payload) => {
          const incoming = payload.new as {
            id: string;
            author_id: string;
            content: string;
            created_at: string;
            likes_count: number;
          };

          // Our own post is already on screen from the insert response.
          if (incoming.author_id === profile.id) return;

          const { data: author } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url, role')
            .eq('id', incoming.author_id)
            .maybeSingle();

          setPosts((current) =>
            current.some((post) => post.id === incoming.id)
              ? current
              : [{ ...incoming, liked_by_me: false, author }, ...current],
          );
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, profile.id]);

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || submitting) return;

    setSubmitting(true);
    const { data, error } = await supabase
      .from('community_posts')
      .insert({ author_id: profile.id, content })
      .select('id, content, created_at, author_id, likes_count')
      .single();

    if (error) {
      toast.error('Could not publish', toUserMessage(error));
      setSubmitting(false);
      return;
    }

    setPosts((current) => [
      {
        ...data,
        liked_by_me: false,
        author: {
          id: profile.id,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          role: profile.role,
        },
      },
      ...current,
    ]);
    setDraft('');
    setSubmitting(false);
  }

  /**
   * Likes are persisted in `post_likes` with the count kept by a database
   * trigger. The old implementation stored them in local component state, so
   * every like vanished on refresh and nobody else ever saw it.
   */
  async function toggleLike(post: FeedPost) {
    const liking = !post.liked_by_me;

    setPosts((current) =>
      current.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked_by_me: liking,
              likes_count: Math.max(0, item.likes_count + (liking ? 1 : -1)),
            }
          : item,
      ),
    );

    const { error } = liking
      ? await supabase
          .from('post_likes')
          .insert({ post_id: post.id, user_id: profile.id })
      : await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', profile.id);

    if (error) {
      // Roll the optimistic update back so the UI matches the database.
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                liked_by_me: post.liked_by_me,
                likes_count: post.likes_count,
              }
            : item,
        ),
      );
      toast.error('Could not update your like', toUserMessage(error));
    }
  }

  async function removePost(post: FeedPost) {
    const ok = await confirm({
      title: 'Delete this post?',
      description: 'It is removed from the feed for everyone.',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!ok) return;

    const { error } = await supabase
      .from('community_posts')
      .delete()
      .eq('id', post.id);

    if (error) {
      toast.error('Could not delete', toUserMessage(error));
      return;
    }
    setPosts((current) => current.filter((item) => item.id !== post.id));
    toast.success('Post deleted');
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <form onSubmit={publish} className="space-y-3">
          <div className="flex gap-3">
            <Avatar
              name={profile.full_name}
              src={profile.avatar_url}
              size="md"
              className="mt-1"
            />
            <div className="flex-1 space-y-2">
              <label htmlFor="community-composer" className="sr-only">
                Share an update
              </label>
              <Textarea
                id="community-composer"
                rows={3}
                value={draft}
                maxLength={MAX_POST_LENGTH}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Share a milestone, ask the ecosystem a question, or post what you have learned…"
              />
              <div className="flex items-center justify-between">
                <CharCount value={draft} max={MAX_POST_LENGTH} />
                <Button
                  type="submit"
                  size="sm"
                  loading={submitting}
                  disabled={!draft.trim()}
                >
                  {submitting ? null : <Send />}
                  Post
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Card>

      {posts.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText />}
          title="The feed is quiet"
          description="Be the first to share something with Pakistan's founder and investor community."
        />
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <Card className="p-6">
                  <div className="flex items-start gap-3">
                    <Avatar
                      name={post.author?.full_name}
                      src={post.author?.avatar_url}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold">
                          {post.author?.full_name ?? 'Member'}
                        </span>
                        <Badge
                          tone={
                            post.author?.role === 'investor' ? 'accent' : 'primary'
                          }
                        >
                          {post.author?.role === 'investor'
                            ? 'Investor'
                            : 'Founder'}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">
                          <time dateTime={post.created_at}>
                            {timeAgo(post.created_at)}
                          </time>
                        </span>
                      </div>

                      <p className="mt-2.5 whitespace-pre-wrap break-words text-sm leading-relaxed">
                        {post.content}
                      </p>

                      <div className="mt-4 flex items-center gap-4 border-t border-border/60 pt-3">
                        <button
                          type="button"
                          onClick={() => toggleLike(post)}
                          aria-pressed={post.liked_by_me}
                          className={cn(
                            'flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-bold transition-colors',
                            post.liked_by_me
                              ? 'text-destructive'
                              : 'text-muted-foreground hover:text-foreground',
                          )}
                        >
                          <Heart
                            className={cn(
                              'size-4',
                              post.liked_by_me && 'fill-current',
                            )}
                          />
                          <span className="tabular-nums">{post.likes_count}</span>
                          <span className="sr-only">
                            {post.liked_by_me ? 'Unlike' : 'Like'} this post
                          </span>
                        </button>

                        {post.author_id === profile.id ? (
                          <button
                            type="button"
                            onClick={() => removePost(post)}
                            className="ml-auto flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-bold text-muted-foreground transition-colors hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {dialog}
    </div>
  );
}
