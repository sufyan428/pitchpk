'use client';

import * as React from 'react';
import { CheckCircle2, Send, User } from 'lucide-react';

import { normalizePhone } from '@/lib/phone';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { Card } from '@/components/ui/primitives';

type Errors = Partial<Record<'name' | 'phone' | 'subject' | 'message', string>>;

/**
 * Contact form.
 *
 * There is no inbox wired up yet, so instead of pretending to send, this
 * composes a mailto: with the message pre-filled. That is honest about what
 * actually happens and still gets the message to a human.
 */
export default function ContactForm() {
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [subject, setSubject] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [errors, setErrors] = React.useState<Errors>({});
  const [sent, setSent] = React.useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Enter your name.';
    const parsed = normalizePhone(phone);
    if (!parsed.ok) next.phone = parsed.error;
    if (subject.trim().length < 3) next.subject = 'Add a short subject.';
    if (message.trim().length < 20) {
      next.message = 'Give us at least a couple of sentences to work with.';
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});

    const body = [
      `Name: ${name.trim()}`,
      `Mobile: ${parsed.ok ? parsed.e164 : phone}`,
      '',
      message.trim(),
    ].join('\n');

    window.location.href = `mailto:hello@pitchpk.app?subject=${encodeURIComponent(
      subject.trim(),
    )}&body=${encodeURIComponent(body)}`;

    setSent(true);
  }

  if (sent) {
    return (
      <Card className="flex flex-col items-center gap-3 p-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-xl bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="font-display text-xl font-bold">Your email is ready</h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          We opened your mail app with the message filled in. Send it and we will
          reply to you directly.
        </p>
        <Button variant="outline" onClick={() => setSent(false)}>
          Write another message
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-7 sm:p-9">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" required error={errors.name}>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Asad Qureshi"
              autoComplete="name"
              leadingIcon={<User />}
            />
          </Field>
          <Field label="Mobile number" required error={errors.phone}>
            <Input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0300 1234567"
              autoComplete="tel"
            />
          </Field>
        </div>

        <Field label="Subject" required error={errors.subject}>
          <Input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Question about investor verification"
            maxLength={120}
          />
        </Field>

        <Field label="Message" required error={errors.message}>
          <Textarea
            rows={5}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={2000}
            placeholder="Tell us what you need help with."
          />
        </Field>

        <Button type="submit" size="lg" block>
          <Send />
          Send message
        </Button>
      </form>
    </Card>
  );
}
