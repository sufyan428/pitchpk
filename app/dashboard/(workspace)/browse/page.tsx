import type { Metadata } from 'next';
import { Search, ShieldCheck } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { Badge, EmptyState, PageHeader } from '@/components/ui/primitives';
import PitchFilters from '@/components/dashboard/PitchFilters';
import PitchCard, { type PitchCardData } from '@/components/dashboard/PitchCard';

export const metadata: Metadata = { title: 'Browse pitches' };

type SearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
}>;

/** Escapes PostgREST pattern metacharacters so a `%` in a search is literal. */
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
    .eq('status', 'published');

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

  // Row-level security already limits this to public pitches plus, for a
  // verified investor, the investor-only ones. No client-side filtering needed.
  const { data, error } = await query.limit(60);
  const pitches = (data ?? []) as unknown as PitchCardData[];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Badge tone="primary">
            <ShieldCheck />
            Verified deal flow
          </Badge>
        }
        title="Browse startup pitches"
        description="Early-stage Pakistani ventures raising seed and growth capital, with the numbers laid out up front."
      />

      <PitchFilters />

      {error ? (
        <EmptyState
          icon={<Search />}
          title="Could not load pitches"
          description="Refresh the page. If this keeps happening, your session may have expired — sign out and back in."
        />
      ) : pitches.length === 0 ? (
        <EmptyState
          icon={<Search />}
          title="No pitches match those filters"
          description="Try a different category, or clear the search to see everything currently raising."
        />
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {pitches.length} {pitches.length === 1 ? 'venture' : 'ventures'} found
          </p>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {pitches.map((pitch) => (
              <PitchCard
                key={pitch.id}
                pitch={pitch}
                href={`/dashboard/browse/${pitch.id}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
