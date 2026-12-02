import type { Metadata } from 'next';
import { Building2, Globe, ShieldCheck, TrendingUp } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  PageHeader,
} from '@/components/ui/primitives';

export const metadata: Metadata = { title: 'Investor network' };

type InvestorRow = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  website_url: string | null;
  is_profile_completed: boolean | null;
  investor_details: {
    organization_name: string;
    employment_status: string;
    investment_interests: string[] | null;
    experience_years: number | null;
  } | null;
};

export default async function InvestorNetworkPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('profiles')
    .select(
      'id, full_name, avatar_url, bio, website_url, is_profile_completed, investor_details(organization_name, employment_status, investment_interests, experience_years)',
    )
    .eq('role', 'investor')
    // Only verified investors belong in a directory founders are meant to trust.
    .eq('is_profile_completed', true)
    .order('created_at', { ascending: false });

  const investors = ((data ?? []) as unknown as InvestorRow[]).filter((inv) => {
    const yrs = inv.investor_details?.experience_years;
    if (typeof yrs === 'number' && yrs < 0) return false;
    if (inv.bio && /(.)\1{5,}/.test(inv.bio)) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Badge tone="accent">
            <ShieldCheck />
            Verified network
          </Badge>
        }
        title="Investor network"
        description="Angels, funds and syndicates who have completed verification and are actively reviewing deals."
      />

      {investors.length === 0 ? (
        <EmptyState
          icon={<Building2 />}
          title="No verified investors yet"
          description="Investors appear here once they finish verification. Check back shortly."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {investors.map((investor) => {
            const details = investor.investor_details;
            return (
              <Card key={investor.id} className="flex flex-col p-6">
                <div className="mb-5 flex items-center gap-3.5">
                  <Avatar
                    name={investor.full_name}
                    src={investor.avatar_url}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-bold">
                      {investor.full_name ?? 'Angel investor'}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <Building2 className="size-3.5 shrink-0" />
                      {details?.organization_name ?? 'Private investor'}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Sector focus
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {details?.investment_interests?.length ? (
                        details.investment_interests.map((interest) => (
                          <Badge key={interest} tone="primary">
                            {interest}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs italic text-muted-foreground">
                          Generalist
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <TrendingUp className="size-3.5 text-primary" />
                      {details?.experience_years
                        ? `${details.experience_years} yrs deploying capital`
                        : 'Venture executive'}
                    </span>
                    <Badge tone="outline">
                      {details?.employment_status === 'business_owner'
                        ? 'Independent angel'
                        : 'Fund partner'}
                    </Badge>
                  </div>

                  {investor.bio ? (
                    <p className="line-clamp-4 rounded-lg border border-border/60 bg-secondary/40 p-3.5 text-xs italic leading-relaxed text-muted-foreground">
                      “{investor.bio}”
                    </p>
                  ) : null}
                </div>

                {investor.website_url ? (
                  <a
                    href={investor.website_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/50 px-4 py-2.5 text-xs font-bold transition-colors hover:bg-secondary"
                  >
                    <Globe className="size-4" />
                    Visit profile
                  </a>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
