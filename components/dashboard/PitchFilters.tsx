'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Search, SlidersHorizontal, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { PITCH_CATEGORIES } from '@/lib/constants';
import { Input } from '@/components/ui/field';
import { Button } from '@/components/ui/button';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'ask-desc', label: 'Largest ask' },
  { value: 'ask-asc', label: 'Smallest ask' },
] as const;

/**
 * Filter state lives in the URL, so a filtered view is shareable, survives a
 * refresh, and lets the results render on the server. The previous version
 * fired a database query on every keystroke; the input is debounced here.
 */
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

  // Keep the box in sync when the URL changes from elsewhere (Reset, back
  // button, a shared link). Adjusted during render rather than in an effect.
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
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:max-w-md">
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by company name…"
            aria-label="Search pitches by company name"
            leadingIcon={<Search />}
            trailing={
              isPending ? (
                <span className="pr-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                </span>
              ) : undefined
            }
          />
        </div>

        <label className="sr-only" htmlFor="pitch-sort">
          Sort pitches
        </label>
        <select
          id="pitch-sort"
          value={activeSort}
          onChange={(event) => push({ sort: event.target.value })}
          className="h-11 cursor-pointer rounded-lg border border-border bg-input px-3 text-sm font-medium focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/15"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {hasFilters ? (
          <Button
            variant="ghost"
            size="md"
            onClick={() => push({ q: null, category: null, sort: null })}
          >
            <X />
            Reset
          </Button>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Filter by category"
        className="scrollbar-none -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
      >
        <SlidersHorizontal
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        {['All', ...PITCH_CATEGORIES].map((category) => {
          const selected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => push({ category })}
              className={cn(
                'shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors',
                selected
                  ? 'bg-primary text-primary-foreground shadow-e1'
                  : 'border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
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
