import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { Badge, PageHeader } from '@/components/ui/primitives';
import InvestorVerificationForm, {
  type VerificationValues,
} from '@/components/dashboard/InvestorVerificationForm';

export const metadata: Metadata = { title: 'Investor verification' };

export default async function CompleteProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Pre-fill if the investor started verification earlier and dropped off.
  const { data: existing } = user
    ? await supabase
        .from('investor_details')
        .select(
          'organization_name, employment_status, investment_interests, experience_years',
        )
        .eq('id', user.id)
        .maybeSingle()
    : { data: null };

  const initialValues: Partial<VerificationValues> | undefined = existing
    ? {
        organization_name: existing.organization_name,
        employment_status:
          existing.employment_status === 'employee' ? 'employee' : 'business_owner',
        investment_interests: existing.investment_interests ?? [],
        experience_years:
          existing.experience_years === null
            ? ''
            : String(existing.experience_years),
      }
    : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow={
          <Badge tone="accent">
            <ShieldCheck />
            One-time verification
          </Badge>
        }
        title="Complete your investor profile"
        description="Founders share confidential numbers in deal rooms, so we ask every investor to say who they are and what they invest in before that door opens."
      />

      <InvestorVerificationForm initialValues={initialValues} />
    </div>
  );
}
