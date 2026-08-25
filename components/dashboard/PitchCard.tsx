import Link from 'next/link';
import { ArrowRight, CalendarDays, Eye, Lock } from 'lucide-react';

import { formatCurrency } from '@/lib/format';
import { Avatar, Badge, Card } from '@/components/ui/primitives';

export type PitchCardData = {
  id: string;
  business_name: string;
  category: string;
  description: string;
  funding_amount: number;
  equity_offered: number;
  visibility: string | null;
  views_count: number | null;
  created_at: string;
  founder?: { full_name: string | null; avatar_url: string | null } | null;
};

export default function PitchCard({
  pitch,
  href,
}: {
  pitch: PitchCardData;
  href: string;
}) {
  const investorsOnly = pitch.visibility === 'investors_only';

  return (
    // `relative` anchors the stretched link below, making the whole card a
    // single click target instead of a card plus a competing "View deal" button.
    <Card interactive className="relative flex flex-col overflow-hidden">
      <div className="flex-1 p-6">
        <div className="mb-4 flex items-start justify-between gap-2">
          <Badge tone="primary">{pitch.category}</Badge>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {investorsOnly ? (
              <Badge tone="accent">
                <Lock />
                Private
              </Badge>
            ) : null}
            <CalendarDays className="size-3.5" aria-hidden />
            <time dateTime={pitch.created_at}>
              {new Date(pitch.created_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </time>
          </div>
        </div>

        <h3 className="font-display text-lg font-bold">
          <Link href={href} className="after:absolute after:inset-0">
            {pitch.business_name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {pitch.description}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-border/70 bg-secondary/40 p-3.5">
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Ask
            </dt>
            <dd className="font-display text-base font-bold text-primary">
              {formatCurrency(pitch.funding_amount)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Equity
            </dt>
            <dd className="font-display text-base font-bold text-accent">
              {pitch.equity_offered}%
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-secondary/25 px-6 py-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar
            name={pitch.founder?.full_name}
            src={pitch.founder?.avatar_url}
            size="sm"
          />
          <span className="truncate text-xs font-semibold">
            {pitch.founder?.full_name ?? 'Founder'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
          {typeof pitch.views_count === 'number' ? (
            <span className="flex items-center gap-1" title="Unique viewers">
              <Eye className="size-3.5" aria-hidden />
              <span className="tabular-nums">{pitch.views_count}</span>
            </span>
          ) : null}
          <ArrowRight className="size-4 text-primary" aria-hidden />
        </div>
      </div>
    </Card>
  );
}
