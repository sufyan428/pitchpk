'use client';

import * as React from 'react';
import { FileText, Globe, Lock, Phone, Save, User } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { toUserMessage } from '@/lib/errors';
import { formatPhone } from '@/lib/phone';
import { MIN_PASSWORD_LENGTH } from '@/lib/constants';
import { useSession } from '@/components/providers/session-provider';
import { Button } from '@/components/ui/button';
import { CharCount, Field, Input, Textarea } from '@/components/ui/field';
import { Card, CardHeader } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';

const BIO_LIMIT = 800;

export default function ProfileSettingsForm() {
  const { profile, refresh } = useSession();
  const supabase = createClient();
  const toast = useToast();

  const [fullName, setFullName] = React.useState(profile.full_name ?? '');
  const [bio, setBio] = React.useState(profile.bio ?? '');
  const [website, setWebsite] = React.useState(profile.website_url ?? '');
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [passwordErrors, setPasswordErrors] = React.useState<
    Record<string, string>
  >({});
  const [changingPassword, setChangingPassword] = React.useState(false);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;

    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (fullName.trim().length > 80) next.fullName = 'Keep your name under 80 characters.';
    if (bio.length > BIO_LIMIT) next.bio = `Keep this under ${BIO_LIMIT} characters.`;
    if (website.trim()) {
      try {
        const url = new URL(website.trim());
        if (!['http:', 'https:'].includes(url.protocol)) {
          next.website = 'Use a http:// or https:// link.';
        }
      } catch {
        next.website = 'That does not look like a valid link.';
      }
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSaving(true);

    // Only these columns are grantable to `authenticated`; role, phone and the
    // verification flag are locked at the database level.
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        bio: bio.trim() || null,
        website_url: website.trim() || null,
      })
      .eq('id', profile.id);

    if (error) {
      toast.error('Could not save', toUserMessage(error));
    } else {
      toast.success('Profile updated');
      await refresh();
    }
    setSaving(false);
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    if (changingPassword) return;

    const next: Record<string, string> = {};
    if (password.length < MIN_PASSWORD_LENGTH) {
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (password !== confirmPassword) {
      next.confirmPassword = 'The two passwords do not match.';
    }

    if (Object.keys(next).length > 0) {
      setPasswordErrors(next);
      return;
    }

    setPasswordErrors({});
    setChangingPassword(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      toast.error('Could not change password', toUserMessage(error));
    } else {
      toast.success('Password changed');
      setPassword('');
      setConfirmPassword('');
    }
    setChangingPassword(false);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Your details"
          description="This is what other members see."
        />
        <form onSubmit={saveProfile} noValidate className="space-y-5 p-6">
          <Field
            label="Full name"
            required
            error={errors.fullName}
            icon={<User className="size-3.5" />}
          >
            <Input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={80}
              autoComplete="name"
            />
          </Field>

          <Field
            label="Mobile number"
            hint="Your number is your login and cannot be changed here. Contact support if it needs to move."
            icon={<Phone className="size-3.5" />}
          >
            <Input
              value={formatPhone(profile.phone_number)}
              readOnly
              disabled
              leadingIcon={<Phone />}
            />
          </Field>

          <div className="space-y-1">
            <Field
              label={profile.role === 'investor' ? 'Investment thesis' : 'About you'}
              error={errors.bio}
              icon={<FileText className="size-3.5" />}
            >
              <Textarea
                rows={4}
                value={bio}
                maxLength={BIO_LIMIT}
                onChange={(event) => setBio(event.target.value)}
                placeholder={
                  profile.role === 'investor'
                    ? 'Cheque size, stage, and what you look for in a founder.'
                    : 'Your background and what you are building.'
                }
              />
            </Field>
            <div className="flex justify-end">
              <CharCount value={bio} max={BIO_LIMIT} />
            </div>
          </div>

          <Field
            label="Website or LinkedIn"
            error={errors.website}
            icon={<Globe className="size-3.5" />}
          >
            <Input
              type="url"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              placeholder="https://example.com"
            />
          </Field>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              {saving ? null : <Save />}
              Save changes
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader
          title="Password"
          description="Choose something you do not use anywhere else."
        />
        <form onSubmit={changePassword} noValidate className="space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="New password"
              required
              error={passwordErrors.password}
              icon={<Lock className="size-3.5" />}
            >
              <Input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </Field>
            <Field
              label="Confirm new password"
              required
              error={passwordErrors.confirmPassword}
              icon={<Lock className="size-3.5" />}
            >
              <Input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="••••••••"
              />
            </Field>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="outline"
              loading={changingPassword}
              disabled={!password && !confirmPassword}
            >
              Change password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
