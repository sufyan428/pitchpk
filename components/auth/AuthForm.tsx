'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { normalizeIdentifier } from '@/lib/phone';
import { toUserMessage } from '@/lib/errors';
import { MIN_PASSWORD_LENGTH, PITCH_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/field';
import { Card } from '@/components/ui/primitives';
import type { ProfileRole } from '@/types/database';

type Mode = 'login' | 'signup';
type Errors = Partial<
  Record<
    'fullName' | 'username' | 'password' | 'orgOrStartup' | 'sector' | 'form',
    string
  >
>;

const DEMO_ACCOUNTS: Record<
  ProfileRole,
  {
    username: string;
    password: string;
    fullName: string;
    orgOrStartup: string;
    sector: string;
  }
> = {
  pitcher: {
    username: 'demo_founder',
    password: 'PitchPKDemo2026!',
    fullName: 'Asad Qureshi',
    orgOrStartup: 'KisanPay Labs',
    sector: 'Agritech',
  },
  investor: {
    username: 'demo_investor',
    password: 'PitchPKDemo2026!',
    fullName: 'Sara Mansoor',
    orgOrStartup: 'Indus Seed Partners',
    sector: 'Fintech',
  },
};

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const isSignup = mode === 'signup';
  const nextPath = searchParams.get('next');
  const redirectTo =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
      ? nextPath
      : '/dashboard';

  const [role, setRole] = React.useState<ProfileRole>(
    searchParams.get('role') === 'investor' ? 'investor' : 'pitcher',
  );
  const [fullName, setFullName] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [orgOrStartup, setOrgOrStartup] = React.useState('');
  const [sector, setSector] = React.useState<string>(PITCH_CATEGORIES[0]);
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [demoLoading, setDemoLoading] = React.useState<ProfileRole | null>(null);

  function validate() {
    const next: Errors = {};

    const parsed = normalizeIdentifier(username);
    if (!parsed.ok) {
      next.username = parsed.error;
    }

    if (isSignup) {
      if (fullName.trim().length < 2) {
        next.fullName = 'Enter your full name.';
      }
      if (orgOrStartup.trim().length < 2) {
        next.orgOrStartup =
          role === 'pitcher'
            ? 'Enter your startup or venture name.'
            : 'Enter your firm name or Independent.';
      }
      if (!sector) {
        next.sector = 'Pick a primary sector.';
      }
    }

    if (!password) {
      next.password = 'Enter your password.';
    } else if (isSignup && password.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    return { errors: next, identity: parsed.ok ? parsed : undefined };
  }

  async function finalizeRoleProfile(
    accountRole: ProfileRole,
    org: string,
    selectedSector: string,
  ) {
    if (accountRole === 'investor') {
      await supabase.rpc('complete_investor_profile', {
        p_organization_name: org.trim(),
        p_employment_status: 'business_owner',
        p_investment_interests: [selectedSector],
        p_experience_years: 3,
        p_bio: `Investing in ${selectedSector} ventures across Pakistan with ${org.trim()}.`,
        p_website_url: '',
      });
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({
            bio: `Founder at ${org.trim()} (${selectedSector}).`,
          })
          .eq('id', user.id);
      }
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting || demoLoading) return;

    const { errors: validationErrors, identity } = validate();
    if (Object.keys(validationErrors).length > 0 || !identity) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email: identity.emailAlias,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone_number: identity.syntheticPhone,
              role,
            },
          },
        });
        if (error) throw error;
        await finalizeRoleProfile(role, orgOrStartup, sector);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: identity.emailAlias,
          password,
        });
        if (error) throw error;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setErrors({ form: toUserMessage(error) });
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(demoRole: ProfileRole) {
    if (submitting || demoLoading) return;
    setErrors({});
    setDemoLoading(demoRole);

    const demo = DEMO_ACCOUNTS[demoRole];
    const identity = normalizeIdentifier(demo.username);
    if (!identity.ok) {
      setDemoLoading(null);
      return;
    }

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: identity.emailAlias,
        password: demo.password,
      });

      if (signInError) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: identity.emailAlias,
          password: demo.password,
          options: {
            data: {
              full_name: demo.fullName,
              phone_number: identity.syntheticPhone,
              role: demoRole,
            },
          },
        });
        if (signUpError) throw signUpError;
        await finalizeRoleProfile(demoRole, demo.orgOrStartup, demo.sector);
      }

      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setErrors({ form: toUserMessage(error) });
      setDemoLoading(null);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md"
    >
      <Card className="p-7 shadow-e3 sm:p-9">
        <div className="mb-6 space-y-2 text-center">
          <Link
            href="/"
            className="mb-1 inline-flex items-center gap-2"
            aria-label="PitchPK home"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-primary-foreground">
              P
            </span>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Pitch<span className="text-primary">PK</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {isSignup ? 'Create your account' : 'Sign in to PitchPK'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isSignup
              ? 'Simple username and password. Pick your role below.'
              : 'Enter your username and password to continue.'}
          </p>
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-destructive/25 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive"
          >
            {errors.form}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isSignup ? (
            <>
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-secondary p-1">
                {(
                  [
                    { value: 'pitcher', label: 'Founder (Pitcher)' },
                    { value: 'investor', label: 'Investor' },
                  ] as const
                ).map((option) => {
                  const selected = role === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setRole(option.value);
                        setErrors({});
                      }}
                      className={cn(
                        'rounded-full py-2 text-xs font-semibold transition-all',
                        selected
                          ? 'bg-card text-foreground shadow-e1'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <Field label="Full name" required error={errors.fullName}>
                <Input
                  type="text"
                  autoComplete="name"
                  placeholder="Asad Qureshi"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  maxLength={80}
                />
              </Field>
            </>
          ) : null}

          <Field
            label="Username"
            required
            error={errors.username}
            hint={isSignup ? 'Letters, numbers, dots, or underscores.' : undefined}
          >
            <Input
              type="text"
              autoComplete="username"
              placeholder={isSignup ? 'asad_founder' : 'demo_founder'}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </Field>

          {isSignup ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={role === 'pitcher' ? 'Startup name' : 'Firm or angel name'}
                required
                error={errors.orgOrStartup}
              >
                <Input
                  type="text"
                  placeholder={role === 'pitcher' ? 'KisanPay' : 'Indus Capital'}
                  value={orgOrStartup}
                  onChange={(event) => setOrgOrStartup(event.target.value)}
                  maxLength={80}
                />
              </Field>

              <Field
                label={role === 'pitcher' ? 'Primary sector' : 'Focus sector'}
                required
                error={errors.sector}
              >
                <Select
                  value={sector}
                  onChange={(event) => setSector(event.target.value)}
                >
                  {PITCH_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          ) : null}

          <Field label="Password" required error={errors.password}>
            <Input
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              trailing={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              }
            />
          </Field>

          <Button
            type="submit"
            size="lg"
            block
            loading={submitting}
            className="mt-2"
          >
            {submitting
              ? isSignup
                ? 'Creating account...'
                : 'Signing in...'
              : isSignup
                ? 'Create account'
                : 'Sign in'}
          </Button>
        </form>

        {/* Quick 1-click demo access */}
        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-center text-xs font-medium text-muted-foreground">
            Instant demo access
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={demoLoading === 'pitcher'}
              disabled={submitting || demoLoading !== null}
              onClick={() => handleDemoLogin('pitcher')}
            >
              Founder Demo
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={demoLoading === 'investor'}
              disabled={submitting || demoLoading !== null}
              onClick={() => handleDemoLogin('investor')}
            >
              Investor Demo
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {isSignup ? (
            <>
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to PitchPK?{' '}
              <Link href="/signup" className="font-semibold text-primary hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </Card>
    </motion.div>
  );
}
