import type { Metadata } from 'next';
import { Briefcase } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, PageHeader } from '@/components/ui/primitives';
import ProfileSettingsForm from '@/components/dashboard/ProfileSettingsForm';
import InvestorVerificationForm, {
  type VerificationValues,
} from '@/components/dashboard/InvestorVerificationForm';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: profileRows } = await supabase.rpc('my_profile');
  const profile = profileRows?.[0];
  if (!profile) return null;

  const isInvestor = profile.role === 'investor';

  const { data: investorDetails } = isInvestor
    ? await supabase
        .from('investor_details')
        .select(
          'organization_name, employment_status, investment_interests, experience_years',
        )
        .eq('id', profile.id)
        .maybeSingle()
    : { data: null };

  const investorInitialValues: Partial<VerificationValues> | undefined =
    investorDetails
      ? {
          organization_name: investorDetails.organization_name,
          employment_status:
            investorDetails.employment_status === 'employee'
              ? 'employee'
              : 'business_owner',
          investment_interests: investorDetails.investment_interests ?? [],
          experience_years:
            investorDetails.experience_years === null
              ? ''
              : String(investorDetails.experience_years),
          bio: profile.bio ?? '',
          website_url: profile.website_url ?? '',
        }
      : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Settings"
        description="Manage how you appear on PitchPK and keep your account secure."
      />

      <ProfileSettingsForm />

      {isInvestor ? (
        <Card>
          <CardHeader
            title="Investment profile"
            description="Shown to founders in the investor network."
            action={<Briefcase className="size-5 text-muted-foreground" />}
          />
          <div className="p-6 pt-0">
            <InvestorVerificationForm
              mode="settings"
              initialValues={investorInitialValues}
            />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
