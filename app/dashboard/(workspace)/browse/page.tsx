import type { Metadata } from 'next';
import { Search } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { EmptyState, PageHeader } from '@/components/ui/primitives';
import PitchFilters from '@/components/dashboard/PitchFilters';
import PitchCard, { type PitchCardData } from '@/components/dashboard/PitchCard';

export const metadata: Metadata = { title: 'Browse pitches' };

type SearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
}>;

function escapeLike(term: string) {
  return term.replace(/[%_\\]/g, (match) => `\\${match}`);
}

export default async function BrowsePitchesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, category, sort } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('pitches')
    .select(
      'id, business_name, category, description, funding_amount, equity_offered, visibility, views_count, created_at, founder:profiles!pitches_pitcher_id_fkey(full_name, avatar_url)',
    )
    .eq('status', 'published')
    .gt('equity_offered', 0);

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }

  if (q?.trim()) {
    const term = escapeLike(q.trim());
    query = query.or(
      `business_name.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`,
    );
  }

  query =
    sort === 'ask-desc'
      ? query.order('funding_amount', { ascending: false })
      : sort === 'ask-asc'
        ? query.order('funding_amount', { ascending: true })
        : query.order('created_at', { ascending: false });

  const { data, error } = await query.limit(60);
  const pitches = (data ?? []) as unknown as PitchCardData[];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Browse pitches"
        description={`${pitches.length} active ${pitches.length === 1 ? 'venture' : 'ventures'} raising capital.`}
      />

      <PitchFilters />

      {error ? (
        <EmptyState
          icon={<Search />}
          title="Could not load pitches"
          description="Refresh the page or sign in again."
        />
      ) : pitches.length === 0 ? (
        <EmptyState
          icon={<Search />}
          title="No matching pitches"
          description="Try another sector or clear your search filter."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pitches.map((pitch) => (
            <PitchCard
              key={pitch.id}
              pitch={pitch}
              href={`/dashboard/browse/${pitch.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
