import type { Metadata } from 'next';
import { Users } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { Badge, PageHeader } from '@/components/ui/primitives';
import CommunityFeed, {
  type FeedPost,
} from '@/components/dashboard/CommunityFeed';

export const metadata: Metadata = { title: 'Community' };

export default async function CommunityPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: posts } = await supabase
    .from('community_posts')
    .select(
      'id, content, created_at, author_id, likes_count, author:profiles!community_posts_author_id_fkey(id, full_name, avatar_url, role)',
    )
    .order('created_at', { ascending: false })
    .limit(50);

  // One query for the viewer's likes instead of an `exists` sub-select per row.
  const { data: myLikes } = await supabase
    .from('post_likes')
    .select('post_id')
    .eq('user_id', user.id);

  const likedIds = new Set((myLikes ?? []).map((like) => like.post_id));

  const initialPosts = ((posts ?? []) as unknown as Omit<
    FeedPost,
    'liked_by_me'
  >[]).map((post) => ({ ...post, liked_by_me: likedIds.has(post.id) }));

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow={
          <Badge tone="primary">
            <Users />
            Founder &amp; investor forum
          </Badge>
        }
        title="Community"
        description="Market insights, fundraising questions, and milestones from across the Pakistani ecosystem."
      />

      <CommunityFeed initialPosts={initialPosts} />
    </div>
  );
}
