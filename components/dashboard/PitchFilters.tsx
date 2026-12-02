'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Search, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { PITCH_CATEGORIES } from '@/lib/constants';
import { Button } from '@/components/ui/button';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'ask-desc', label: 'Largest ask' },
  { value: 'ask-asc', label: 'Smallest ask' },
] as const;

export default function PitchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();

  const activeQuery = searchParams.get('q') ?? '';
  const activeCategory = searchParams.get('category') ?? 'All';
  const activeSort = searchParams.get('sort') ?? 'newest';

  const [query, setQuery] = React.useState(activeQuery);
  const [lastUrlQuery, setLastUrlQuery] = React.useState(activeQuery);

  if (lastUrlQuery !== activeQuery) {
    setLastUrlQuery(activeQuery);
    setQuery(activeQuery);
  }

  const push = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === 'All' || value === 'newest') params.delete(key);
        else params.set(key, value);
      }
      const search = params.toString();
      startTransition(() =>
        router.replace(search ? `${pathname}?${search}` : pathname, {
          scroll: false,
        }),
      );
    },
    [pathname, router, searchParams],
  );

  React.useEffect(() => {
    if (query === activeQuery) return;
    const timer = setTimeout(() => push({ q: query.trim() || null }), 350);
    return () => clearTimeout(timer);
  }, [query, activeQuery, push]);

  const hasFilters =
    activeQuery !== '' || activeCategory !== 'All' || activeSort !== 'newest';

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search company or sector..."
            aria-label="Search pitches by company name"
            className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          {isPending ? (
            <Loader2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="pitch-sort">
            Sort pitches
          </label>
          <select
            id="pitch-sort"
            value={activeSort}
            onChange={(event) => push({ sort: event.target.value })}
            className="h-10 cursor-pointer rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {hasFilters ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => push({ q: null, category: null, sort: null })}
            >
              <X />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {/* Reference-style Dark Pill Active Sector Strip */}
      <div
        role="group"
        aria-label="Filter by category"
        className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-1"
      >
        {['All', ...PITCH_CATEGORIES].map((category) => {
          const selected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => push({ category })}
              className={cn(
                'shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                selected
                  ? 'bg-foreground text-background'
                  : 'border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
              )}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
