'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  DollarSign,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Lightbulb,
  Percent,
  Save,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { FOUNDER_COMMITMENTS, PITCH_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CharCount, Field, Input, Select, Textarea } from '@/components/ui/field';
import { Card } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';

export type PitchFormValues = {
  business_name: string;
  category: string;
  idea_type: 'new' | 'existing';
  description: string;
  problem_solved: string;
  potential_growth: string;
  investor_ask: string;
  why_us: string;
  team_type: 'individual' | 'team';
  team_details: string;
  current_status: string;
  traction_details: string;
  revenue_model: string;
  funding_amount: string;
  equity_offered: string;
  website_url: string;
  visibility: 'public' | 'investors_only';
};

export const EMPTY_PITCH: PitchFormValues = {
  business_name: '',
  category: PITCH_CATEGORIES[0],
  idea_type: 'new',
  description: '',
  problem_solved: '',
  potential_growth: '',
  investor_ask: '',
  why_us: '',
  team_type: 'individual',
  team_details: '',
  current_status: 'full_time_founder',
  traction_details: '',
  revenue_model: '',
  funding_amount: '',
  equity_offered: '',
  website_url: '',
  visibility: 'public',
};

type Errors = Partial<Record<keyof PitchFormValues | 'form', string>>;

const LIMITS = {
  business_name: 80,
  description: 2000,
  problem_solved: 1500,
  potential_growth: 1500,
  investor_ask: 1000,
  why_us: 1500,
  team_details: 1000,
  traction_details: 1000,
  revenue_model: 1000,
} as const;

/**
 * Single source of truth for the pitch schema.
 *
 * Create and edit previously used two different forms with two different
 * field sets: creating a pitch never asked for `investor_ask` (a NOT NULL
 * column, so it was silently stored as an empty string) and editing dropped
 * traction, revenue model, team details and founder commitment entirely, so
 * saving an edit wiped nothing but showed the founder an incomplete picture.
 */
export default function PitchForm({
  mode,
  pitchId,
  initialValues,
}: {
  mode: 'create' | 'edit';
  pitchId?: string;
  initialValues?: PitchFormValues;
}) {
  const router = useRouter();
  const toast = useToast();
  const supabase = createClient();

  const [values, setValues] = React.useState<PitchFormValues>(
    initialValues ?? EMPTY_PITCH,
  );
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);

  const set = React.useCallback(
    <K extends keyof PitchFormValues>(key: K, value: PitchFormValues[K]) => {
      setValues((current) => ({ ...current, [key]: value }));
      setErrors((current) =>
        current[key] ? { ...current, [key]: undefined } : current,
      );
    },
    [],
  );

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;
    set(name as keyof PitchFormValues, value as never);
  };

  function validate(): Errors {
    const next: Errors = {};
    const need = (key: keyof PitchFormValues, min: number, label: string) => {
      const value = values[key].trim();
      if (value.length < min) {
        next[key] = `${label} needs at least ${min} characters.`;
      } else if (key in LIMITS && value.length > LIMITS[key as keyof typeof LIMITS]) {
        next[key] = `Keep this under ${LIMITS[key as keyof typeof LIMITS]} characters.`;
      }
    };

    need('business_name', 2, 'The business name');
    need('description', 40, 'The description');
    need('problem_solved', 20, 'The problem');
    need('potential_growth', 20, 'The growth plan');
    need('investor_ask', 20, 'The use of funds');
    need('why_us', 20, 'This answer');

    if (values.team_type === 'team' && values.team_details.trim().length < 10) {
      next.team_details = 'Tell investors who is on the team.';
    }

    const funding = Number(values.funding_amount);
    if (!values.funding_amount.trim() || !Number.isFinite(funding) || funding <= 0) {
      next.funding_amount = 'Enter the amount you are raising.';
    } else if (funding > 1_000_000_000) {
      next.funding_amount = 'That figure looks too large. Enter it in US dollars.';
    }

    const equity = Number(values.equity_offered);
    if (!values.equity_offered.trim() || !Number.isFinite(equity)) {
      next.equity_offered = 'Enter the equity you are offering.';
    } else if (equity <= 0 || equity > 100) {
      next.equity_offered = 'Equity must be between 0 and 100 percent.';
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

    return next;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Move the founder to the first thing that needs fixing.
      document
        .querySelector('[aria-invalid="true"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setErrors({});
    setSubmitting(true);

    const payload = {
      business_name: values.business_name.trim(),
      category: values.category,
      idea_type: values.idea_type,
      description: values.description.trim(),
      problem_solved: values.problem_solved.trim(),
      potential_growth: values.potential_growth.trim(),
      investor_ask: values.investor_ask.trim(),
      why_us: values.why_us.trim(),
      team_type: values.team_type,
      team_details: values.team_details.trim() || null,
      current_status: values.current_status,
      traction_details: values.traction_details.trim() || null,
      revenue_model: values.revenue_model.trim() || null,
      funding_amount: Number(values.funding_amount),
      equity_offered: Number(values.equity_offered),
      website_url: values.website_url.trim() || null,
      visibility: values.visibility,
      status: 'published' as const,
    };

    try {
      if (mode === 'create') {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error('Your session expired. Sign in again.');

        const { data, error } = await supabase
          .from('pitches')
          .insert({ ...payload, pitcher_id: user.id })
          .select('id')
          .single();
        if (error) throw error;

        toast.success('Pitch published', 'Investors can now find your venture.');
        router.push(`/dashboard/my-pitches/${data.id}`);
      } else {
        const { error } = await supabase
          .from('pitches')
          .update(payload)
          .eq('id', pitchId!);
        if (error) throw error;

        toast.success('Changes saved');
      }
      router.refresh();
    } catch (error) {
      const message = toUserMessage(error);
      setErrors({ form: message });
      toast.error(
        mode === 'create' ? 'Could not publish' : 'Could not save',
        message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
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

      <Section
        step={1}
        title="Startup identity"
        description="How your venture appears in the marketplace."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Business name"
            required
            error={errors.business_name}
            icon={<Building2 className="size-3.5" />}
          >
            <Input
              name="business_name"
              value={values.business_name}
              onChange={handleChange}
              placeholder="AgriPak Dynamics"
              maxLength={LIMITS.business_name}
            />
          </Field>

          <Field
            label="Industry"
            required
            error={errors.category}
            icon={<Tag className="size-3.5" />}
          >
            <Select
              name="category"
              value={values.category}
              onChange={handleChange}
            >
              {PITCH_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Stage" icon={<Lightbulb className="size-3.5" />}>
          <ChoiceGroup
            name="idea_type"
            value={values.idea_type}
            onChange={(value) => set('idea_type', value as 'new' | 'existing')}
            options={[
              { value: 'new', label: 'New concept', caption: 'Pre-seed idea' },
              {
                value: 'existing',
                label: 'Existing business',
                caption: 'Has traction or revenue',
              },
            ]}
          />
        </Field>
      </Section>

      <Section
        step={2}
        title="The opportunity"
        description="The substance investors actually read."
      >
        <LongField
          label="Elevator pitch"
          name="description"
          icon={<FileText className="size-3.5" />}
          value={values.description}
          error={errors.description}
          onChange={handleChange}
          rows={5}
          max={LIMITS.description}
          placeholder="What does your company do, who are your customers, and what makes the timing right?"
          required
        />
        <LongField
          label="Problem being solved"
          name="problem_solved"
          icon={<AlertCircle className="size-3.5" />}
          value={values.problem_solved}
          error={errors.problem_solved}
          onChange={handleChange}
          max={LIMITS.problem_solved}
          placeholder="Describe the market friction your startup removes."
          required
        />
        <LongField
          label="Growth potential and strategy"
          name="potential_growth"
          icon={<TrendingUp className="size-3.5" />}
          value={values.potential_growth}
          error={errors.potential_growth}
          onChange={handleChange}
          max={LIMITS.potential_growth}
          placeholder="Market size, unit economics, and your three-year expansion plan."
          required
        />
        <LongField
          label="What the investment will be used for"
          name="investor_ask"
          icon={<DollarSign className="size-3.5" />}
          value={values.investor_ask}
          error={errors.investor_ask}
          onChange={handleChange}
          max={LIMITS.investor_ask}
          placeholder="Break the raise down: hiring, inventory, runway, marketing."
          required
        />
        <LongField
          label="Why invest in you"
          name="why_us"
          icon={<CheckCircle2 className="size-3.5" />}
          value={values.why_us}
          error={errors.why_us}
          onChange={handleChange}
          max={LIMITS.why_us}
          placeholder="Proprietary technology, distribution, licences, or founder track record."
          required
        />
        <LongField
          label="Traction so far"
          name="traction_details"
          icon={<TrendingUp className="size-3.5" />}
          value={values.traction_details}
          error={errors.traction_details}
          onChange={handleChange}
          max={LIMITS.traction_details}
          placeholder="Revenue, users, pilots, letters of intent. Leave blank if pre-launch."
        />
        <LongField
          label="Revenue model"
          name="revenue_model"
          icon={<DollarSign className="size-3.5" />}
          value={values.revenue_model}
          error={errors.revenue_model}
          onChange={handleChange}
          max={LIMITS.revenue_model}
          placeholder="How the business makes money, and at what margin."
        />
      </Section>

      <Section step={3} title="Team" description="Who is building this.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Team structure"
            icon={<Users className="size-3.5" />}
            error={errors.team_type}
          >
            <Select
              name="team_type"
              value={values.team_type}
              onChange={handleChange}
            >
              <option value="individual">Solo founder</option>
              <option value="team">Co-founders / full team</option>
            </Select>
          </Field>

          <Field label="Your commitment" error={errors.current_status}>
            <Select
              name="current_status"
              value={values.current_status}
              onChange={handleChange}
            >
              {FOUNDER_COMMITMENTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {values.team_type === 'team' ? (
          <LongField
            label="Team details"
            name="team_details"
            value={values.team_details}
            error={errors.team_details}
            onChange={handleChange}
            max={LIMITS.team_details}
            placeholder="Names, roles, and what each person has shipped before."
            required
          />
        ) : null}
      </Section>

      <Section
        step={4}
        title="Deal terms"
        description="The numbers, and who gets to see them."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Funding required (USD)"
            required
            error={errors.funding_amount}
            icon={<DollarSign className="size-3.5" />}
          >
            <Input
              name="funding_amount"
              type="number"
              inputMode="numeric"
              min={1}
              step={1000}
              value={values.funding_amount}
              onChange={handleChange}
              placeholder="50000"
            />
          </Field>

          <Field
            label="Equity offered (%)"
            required
            error={errors.equity_offered}
            icon={<Percent className="size-3.5" />}
          >
            <Input
              name="equity_offered"
              type="number"
              inputMode="decimal"
              min={0.1}
              max={100}
              step={0.5}
              value={values.equity_offered}
              onChange={handleChange}
              placeholder="10"
            />
          </Field>
        </div>

        <Field
          label="Website or deck link"
          error={errors.website_url}
          hint="Optional. A public link investors can open."
          icon={<Globe className="size-3.5" />}
        >
          <Input
            name="website_url"
            type="url"
            value={values.website_url}
            onChange={handleChange}
            placeholder="https://yourstartup.com"
          />
        </Field>

        <Field label="Visibility" icon={<Eye className="size-3.5" />}>
          <ChoiceGroup
            name="visibility"
            value={values.visibility}
            onChange={(value) =>
              set('visibility', value as 'public' | 'investors_only')
            }
            options={[
              {
                value: 'public',
                label: 'Public',
                caption: 'Every signed-in member can read it',
                icon: <Eye className="size-4" />,
              },
              {
                value: 'investors_only',
                label: 'Investors only',
                caption: 'Hidden from everyone but verified investors',
                icon: <EyeOff className="size-4" />,
              },
            ]}
          />
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-4 border-t border-border bg-card/90 px-4 py-4 backdrop-blur-md sm:mx-0 sm:rounded-lg sm:border sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {mode === 'create'
              ? 'Your pitch goes live as soon as you publish. You can edit it any time.'
              : 'Changes are visible to investors immediately.'}
          </p>
          <Button type="submit" size="lg" loading={submitting}>
            {submitting ? null : mode === 'create' ? <ArrowRight /> : <Save />}
            {mode === 'create' ? 'Publish pitch' : 'Save changes'}
          </Button>
        </div>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */

function Section({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-6 flex items-start gap-3 border-b border-border/70 pb-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft font-display text-sm font-extrabold text-primary">
          {step}
        </span>
        <div>
          <h2 className="font-display text-base font-bold">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </Card>
  );
}

function LongField({
  label,
  name,
  value,
  error,
  onChange,
  max,
  rows = 4,
  placeholder,
  required,
  icon,
}: {
  label: string;
  name: string;
  value: string;
  error?: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  max: number;
  rows?: number;
  placeholder?: string;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Field label={label} required={required} error={error} icon={icon}>
        <Textarea
          name={name}
          value={value}
          onChange={onChange}
          rows={rows}
          maxLength={max}
          placeholder={placeholder}
        />
      </Field>
      <div className="flex justify-end">
        <CharCount value={value} max={max} />
      </div>
    </div>
  );
}

function ChoiceGroup({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: {
    value: string;
    label: string;
    caption: string;
    icon?: React.ReactNode;
  }[];
}) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-lg border p-4 text-left transition-all',
              selected
                ? 'border-primary bg-primary text-primary-foreground shadow-e2'
                : 'border-border bg-secondary/40 hover:border-primary/40',
            )}
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              {option.icon}
              {option.label}
            </span>
            <span
              className={cn(
                'mt-1 block text-xs',
                selected ? 'text-primary-foreground/80' : 'text-muted-foreground',
              )}
            >
              {option.caption}
            </span>
          </button>
        );
      })}
    </div>
  );
}
