import type { Metadata } from 'next';
import {
  Briefcase,
  CheckCircle2,
  Lock,
  MessageSquare,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

import { ButtonLink } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'How PitchPK works for founders and for investors, step by step.',
};

const FOUNDER_STEPS = [
  'Sign up with your name, mobile number and a password.',
  'Fill in a structured pitch: problem, plan, ask, equity, traction.',
  'Choose whether it is public or restricted to verified investors.',
  'Watch unique-viewer counts and answer investors in private rooms.',
];

const INVESTOR_STEPS = [
  'Sign up and complete a one-time verification of who you are.',
  'Browse and filter live deal flow by sector, ask size and recency.',
  'Open a private room on any pitch worth a conversation.',
  'Share documents, ask diligence questions, and lock in a meeting.',
];

export default function WhatIsPitchPkPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <Badge tone="primary">
          <Sparkles />
          How it works
        </Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          One platform, two sides of the table
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground">
          PitchPK is a marketplace for early-stage capital in Pakistan. Founders
          publish structured pitches, verified investors browse them, and the
          conversation happens in a private deal room on the platform.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        <Card className="space-y-5 p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <TrendingUp className="size-5" />
            </span>
            <h2 className="font-display text-xl font-bold">For founders</h2>
          </div>
          <ol className="space-y-3">
            {FOUNDER_STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <ButtonLink href="/signup?role=pitcher" block>
            Publish a pitch
          </ButtonLink>
        </Card>

        <Card className="space-y-5 p-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Briefcase className="size-5" />
            </span>
            <h2 className="font-display text-xl font-bold">For investors</h2>
          </div>
          <ol className="space-y-3">
            {INVESTOR_STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-accent">
                  {index + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <ButtonLink href="/signup?role=investor" variant="accent" block>
            Join as an investor
          </ButtonLink>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Card className="space-y-3 p-7">
          <Lock className="size-6 text-primary" />
          <h3 className="font-display text-base font-bold">
            Confidentiality controls
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Mark a pitch investors-only and it disappears from everyone else&rsquo;s
            view — enforced by row-level security, not by hiding a link.
          </p>
        </Card>
        <Card className="space-y-3 p-7">
          <MessageSquare className="size-6 text-primary" />
          <h3 className="font-display text-base font-bold">Private deal rooms</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Real-time messaging between exactly two people, with attachments and
            a shared meeting schedule. Either side can close the room.
          </p>
        </Card>
        <Card className="space-y-3 p-7">
          <Search className="size-6 text-primary" />
          <h3 className="font-display text-base font-bold">Comparable deals</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Ask size, equity and sector on every card, so investors can sort deal
            flow instead of reading twenty decks to find the numbers.
          </p>
        </Card>
      </div>

      <Card className="mt-8 flex flex-col items-start gap-3 bg-secondary/40 p-7 sm:flex-row sm:items-center">
        <CheckCircle2 className="size-6 shrink-0 text-primary" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          <strong className="text-foreground">No email required.</strong> Your
          mobile number is your login. There is nothing to verify by email and no
          confirmation link to wait for.
        </p>
      </Card>
    </div>
  );
}
