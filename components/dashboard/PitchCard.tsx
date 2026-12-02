import Link from 'next/link';
import { Eye, Lock } from 'lucide-react';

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

const SECTOR_COVER: Record<string, string> = {
  Agritech: 'bg-[#DCE8DC] text-[#1B5E42] dark:bg-[#1E3124] dark:text-[#7CD1A5]',
  Fintech: 'bg-[#E2ECE6] text-[#16523A] dark:bg-[#1B2F27] dark:text-[#70CFA2]',
  Health: 'bg-[#F5E0D3] text-[#9E4927] dark:bg-[#33221B] dark:text-[#F0A482]',
  'E-commerce': 'bg-[#F3E2D0] text-[#8E4F22] dark:bg-[#312419] dark:text-[#E8AC7E]',
  SaaS: 'bg-[#E3E7F0] text-[#2B4370] dark:bg-[#1E2534] dark:text-[#9BB5E8]',
  Education: 'bg-[#EFE6D2] text-[#7D5817] dark:bg-[#2F281A] dark:text-[#E5C17A]',
  Logistics: 'bg-[#E4E8E0] text-[#354F38] dark:bg-[#212922] dark:text-[#A5C4A8]',
  'Clean Energy': 'bg-[#D9EAE2] text-[#175743] dark:bg-[#192F27] dark:text-[#75CFB1]',
  Food: 'bg-[#F4E6D6] text-[#8A4F1F] dark:bg-[#30241A] dark:text-[#EAB384]',
  'Real Estate': 'bg-[#E8E2DA] text-[#5C4932] dark:bg-[#2A2520] dark:text-[#D1BEAA]',
};

export default function PitchCard({
  pitch,
  href,
}: {
  pitch: PitchCardData;
  href: string;
}) {
  const investorsOnly = pitch.visibility === 'investors_only';
  const coverStyle =
    SECTOR_COVER[pitch.category] ??
    'bg-secondary text-foreground';

  return (
    <Card interactive className="relative flex flex-col overflow-hidden p-3">
      {/* Minimal Visual Sector Cover */}
      <div
        className={`relative flex h-28 flex-col justify-between rounded-xl p-4 ${coverStyle}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-e1">
            {pitch.category}
          </span>
          {investorsOnly ? (
            <Badge tone="accent">
              <Lock />
              Private
            </Badge>
          ) : null}
        </div>
        <p className="text-xl font-extrabold tracking-tight opacity-90">
          {formatCurrency(pitch.funding_amount)}
          <span className="ml-2 text-xs font-semibold opacity-75">
            for {pitch.equity_offered}% equity
          </span>
        </p>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h3 className="text-base font-bold leading-snug text-foreground">
          <Link href={href} className="after:absolute after:inset-0">
            {pitch.business_name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
          {pitch.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/80 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar
              name={pitch.founder?.full_name}
              src={pitch.founder?.avatar_url}
              size="sm"
            />
            <span className="truncate text-xs font-medium text-foreground">
              {pitch.founder?.full_name ?? 'Founder'}
            </span>
          </div>

          {typeof pitch.views_count === 'number' ? (
            <span
              className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
              title="Unique viewers"
            >
              <Eye className="size-3.5" aria-hidden />
              <span className="tabular-nums">{pitch.views_count}</span>
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
