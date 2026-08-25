'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Globe,
  TrendingUp,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { PITCH_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CharCount, Field, Input, Textarea } from '@/components/ui/field';
import { Card } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';

export type VerificationValues = {
  organization_name: string;
  employment_status: 'employee' | 'business_owner';
  investment_interests: string[];
  experience_years: string;
  bio: string;
  website_url: string;
};

const BIO_LIMIT = 800;

export default function InvestorVerificationForm({
  initialValues,
  mode = 'onboarding',
}: {
  initialValues?: Partial<VerificationValues>;
  mode?: 'onboarding' | 'settings';
}) {
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();

  const [values, setValues] = React.useState<VerificationValues>({
    organization_name: initialValues?.organization_name ?? '',
    employment_status: initialValues?.employment_status ?? 'business_owner',
    investment_interests: initialValues?.investment_interests ?? [],
    experience_years: initialValues?.experience_years ?? '',
    bio: initialValues?.bio ?? '',
    website_url: initialValues?.website_url ?? '',
  });
  const [errors, setErrors] = React.useState<
    Partial<Record<keyof VerificationValues | 'form', string>>
  >({});
  const [saving, setSaving] = React.useState(false);

  function toggleInterest(category: string) {
    setValues((current) => ({
      ...current,
      investment_interests: current.investment_interests.includes(category)
        ? current.investment_interests.filter((item) => item !== category)
        : [...current.investment_interests, category],
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;

    const next: typeof errors = {};

    if (values.organization_name.trim().length < 2) {
      next.organization_name = 'Enter your fund, firm, or "Independent".';
    }

    const years = Number(values.experience_years);
    if (
      !values.experience_years.trim() ||
      !Number.isInteger(years) ||
      years < 0 ||
      years > 80
    ) {
      next.experience_years = 'Enter a whole number between 0 and 80.';
    }

    if (values.investment_interests.length === 0) {
      next.investment_interests = 'Pick at least one sector you invest in.';
    }

    if (values.bio.trim().length < 30) {
      next.bio = 'Give founders at least a couple of sentences to go on.';
    } else if (values.bio.trim().length > BIO_LIMIT) {
      next.bio = `Keep this under ${BIO_LIMIT} characters.`;
    }

    if (values.website_url.trim()) {
      try {
        const url = new URL(values.website_url.trim());
        if (!['http:', 'https:'].includes(url.protocol)) {
          next.website_url = 'Use a http:// or https:// link.';
        }
      } catch {
        next.website_url = 'That does not look like a valid link.';
      }
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      // A single RPC writes investor_details and flips is_profile_completed in
      // one transaction. Clients cannot set that flag directly — it is what
      // unlocks investor-only pitches in RLS, so it is not theirs to grant.
      const { error } = await supabase.rpc('complete_investor_profile', {
        p_organization_name: values.organization_name.trim(),
        p_employment_status: values.employment_status,
        p_investment_interests: values.investment_interests,
        p_experience_years: years,
        p_bio: values.bio.trim(),
        p_website_url: values.website_url.trim(),
      });
      if (error) throw error;

      if (mode === 'onboarding') {
        toast.success(
          'Verification complete',
          'You can now open deal rooms with founders.',
        );
        router.replace('/dashboard');
      } else {
        toast.success('Investment profile updated');
      }
      router.refresh();
    } catch (error) {
      const message = toUserMessage(error);
      setErrors({ form: message });
      toast.error('Could not save your profile', message);
      setSaving(false);
    }
  }

  // In settings this form is already inside a card section, so it renders bare
  // to avoid a card nested inside a card.
  const Wrapper = mode === 'onboarding' ? Card : React.Fragment;
  const wrapperProps =
    mode === 'onboarding' ? { className: 'p-6 sm:p-9' } : {};

  return (
    <Wrapper {...wrapperProps}>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {errors.form ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive"
          >
            <AlertCircle className="mt-px size-4 shrink-0" />
            {errors.form}
          </div>
        ) : null}

        <Field
          label="Fund or organisation"
          required
          error={errors.organization_name}
          hint='Write "Independent" if you invest personally.'
          icon={<Building2 className="size-3.5" />}
        >
          <Input
            value={values.organization_name}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                organization_name: event.target.value,
              }))
            }
            placeholder="Indus Capital"
            maxLength={120}
          />
        </Field>

        <Field
          label="Investor type"
          error={errors.employment_status}
          icon={<Briefcase className="size-3.5" />}
        >
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
            {(
              [
                {
                  value: 'employee',
                  label: 'Fund partner',
                  caption: 'Investing institutional capital',
                },
                {
                  value: 'business_owner',
                  label: 'Independent angel',
                  caption: 'Investing your own capital',
                },
              ] as const
            ).map((option) => {
              const selected = values.employment_status === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    setValues((current) => ({
                      ...current,
                      employment_status: option.value,
                    }))
                  }
                  className={cn(
                    'rounded-lg border p-4 text-left transition-all',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground shadow-e2'
                      : 'border-border bg-secondary/40 hover:border-primary/40',
                  )}
                >
                  <span className="block text-sm font-bold">{option.label}</span>
                  <span
                    className={cn(
                      'mt-1 block text-xs',
                      selected
                        ? 'text-primary-foreground/80'
                        : 'text-muted-foreground',
                    )}
                  >
                    {option.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </Field>

        <Field
          label="Sectors you invest in"
          required
          error={errors.investment_interests}
        >
          <div className="flex flex-wrap gap-2">
            {PITCH_CATEGORIES.map((category) => {
              const selected = values.investment_interests.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleInterest(category)}
                  className={cn(
                    'rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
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
        </Field>

        <Field
          label="Years deploying capital"
          required
          error={errors.experience_years}
          icon={<TrendingUp className="size-3.5" />}
          className="sm:max-w-xs"
        >
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={80}
            step={1}
            value={values.experience_years}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                experience_years: event.target.value,
              }))
            }
            placeholder="5"
          />
        </Field>

        <div className="space-y-1">
          <Field
            label="Investment thesis"
            required
            error={errors.bio}
            hint="Cheque size, stage, and the founder qualities you look for."
            icon={<FileText className="size-3.5" />}
          >
            <Textarea
              rows={4}
              value={values.bio}
              maxLength={BIO_LIMIT}
              onChange={(event) =>
                setValues((current) => ({ ...current, bio: event.target.value }))
              }
              placeholder="I write $25k–$100k cheques into pre-seed fintech and logistics, and I look for founders who have already sold something to a real customer."
            />
          </Field>
          <div className="flex justify-end">
            <CharCount value={values.bio} max={BIO_LIMIT} />
          </div>
        </div>

        <Field
          label="Website or LinkedIn"
          error={errors.website_url}
          hint="Optional, but it builds trust with founders."
          icon={<Globe className="size-3.5" />}
        >
          <Input
            type="url"
            value={values.website_url}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                website_url: event.target.value,
              }))
            }
            placeholder="https://linkedin.com/in/your-profile"
          />
        </Field>

        <Button type="submit" size="lg" block loading={saving}>
          {saving ? null : <CheckCircle2 />}
          {mode === 'onboarding' ? 'Complete verification' : 'Save changes'}
        </Button>
      </form>
    </Wrapper>
  );
}
