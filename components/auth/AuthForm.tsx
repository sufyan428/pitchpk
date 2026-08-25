'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  Phone,
  TrendingUp,
  User,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { normalizePhone, phoneToAuthAlias } from '@/lib/phone';
import { toUserMessage } from '@/lib/errors';
import { MIN_PASSWORD_LENGTH } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { Card } from '@/components/ui/primitives';
import type { ProfileRole } from '@/types/database';

type Mode = 'login' | 'signup';
type Errors = Partial<Record<'fullName' | 'phone' | 'password' | 'form', string>>;

const ROLE_OPTIONS: {
  value: ProfileRole;
  label: string;
  caption: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'pitcher',
    label: 'Founder',
    caption: 'Raise capital',
    icon: <TrendingUp />,
  },
  {
    value: 'investor',
    label: 'Investor',
    caption: 'Find deals',
    icon: <Briefcase />,
  },
];

/** Rough, honest strength signal — not a security control. */
function scorePassword(password: string) {
  let score = 0;
  if (password.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 4);
}

const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = [
  'bg-destructive',
  'bg-destructive',
  'bg-warning',
  'bg-accent',
  'bg-success',
];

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
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);

  const strength = scorePassword(password);

  function validate(): { errors: Errors; e164?: string } {
    const next: Errors = {};

    if (isSignup && fullName.trim().length < 2) {
      next.fullName = 'Enter your full name.';
    }

    const parsedPhone = normalizePhone(phone);
    if (!parsedPhone.ok) {
      next.phone = parsedPhone.error;
    }

    if (!password) {
      next.password = 'Enter your password.';
    } else if (isSignup && password.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    return { errors: next, e164: parsedPhone.ok ? parsedPhone.e164 : undefined };
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    const { errors: validationErrors, e164 } = validate();
    if (Object.keys(validationErrors).length > 0 || !e164) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      // The alias is derived from the number, never typed or displayed.
      const alias = phoneToAuthAlias(e164);

      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email: alias,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone_number: e164,
              role,
            },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: alias,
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md"
    >
      <Card className="p-7 shadow-e4 sm:p-9">
        <div className="mb-7 space-y-2 text-center">
          <Link
            href="/"
            className="mb-1 inline-flex items-center gap-2"
            aria-label="PitchPK home"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-display text-lg font-extrabold text-primary-foreground">
              P
            </span>
            <span className="font-display text-2xl font-bold text-primary">
              Pitch<span className="text-accent">PK</span>
            </span>
          </Link>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isSignup
              ? 'Your mobile number is your PitchPK login. No email needed.'
              : 'Sign in with the mobile number you registered.'}
          </p>
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-destructive/25 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive"
          >
            {errors.form}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isSignup ? (
            <>
              <fieldset className="space-y-1.5">
                <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  I am joining as
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {ROLE_OPTIONS.map((option) => {
                    const selected = role === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setRole(option.value)}
                        className={cn(
                          'flex flex-col items-center gap-1 rounded-lg border p-3.5 text-center transition-all [&_svg]:size-5',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground shadow-e2'
                            : 'border-border bg-secondary/40 text-muted-foreground hover:border-primary/40 hover:text-foreground',
                        )}
                      >
                        {option.icon}
                        <span className="text-xs font-bold">{option.label}</span>
                        <span
                          className={cn(
                            'text-[11px]',
                            selected
                              ? 'text-primary-foreground/75'
                              : 'text-muted-foreground',
                          )}
                        >
                          {option.caption}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <Field
                label="Full name"
                required
                error={errors.fullName}
                icon={<User className="size-3.5" />}
              >
                <Input
                  type="text"
                  autoComplete="name"
                  placeholder="Asad Qureshi"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  leadingIcon={<User />}
                  maxLength={80}
                />
              </Field>
            </>
          ) : null}

          <Field
            label="Mobile number"
            required
            error={errors.phone}
            hint={isSignup ? 'Pakistani numbers work as 0300 1234567.' : undefined}
            icon={<Phone className="size-3.5" />}
          >
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0300 1234567"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              leadingIcon={<Phone />}
            />
          </Field>

          <Field
            label="Password"
            required
            error={errors.password}
            icon={<Lock className="size-3.5" />}
          >
            <Input
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              leadingIcon={<Lock />}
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

          {isSignup && password.length > 0 ? (
            <div className="space-y-1.5" aria-live="polite">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={cn(
                      'h-1 flex-1 rounded-full transition-colors',
                      index < strength
                        ? STRENGTH_COLORS[strength]
                        : 'bg-border',
                    )}
                  />
                ))}
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Password strength: {STRENGTH_LABELS[strength]}
              </p>
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            block
            loading={submitting}
            className="mt-2"
          >
            {submitting
              ? isSignup
                ? 'Creating account…'
                : 'Signing in…'
              : isSignup
                ? 'Create account'
                : 'Sign in'}
            {submitting ? null : <ArrowRight />}
          </Button>
        </form>

        <p className="mt-7 border-t border-border/70 pt-6 text-center text-xs text-muted-foreground">
          {isSignup ? (
            <>
              Already registered?{' '}
              <Link href="/login" className="font-bold text-primary hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to PitchPK?{' '}
              <Link href="/signup" className="font-bold text-primary hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </Card>
    </motion.div>
  );
}
