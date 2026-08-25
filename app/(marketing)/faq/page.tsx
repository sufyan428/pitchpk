import type { Metadata } from 'next';
import { HelpCircle } from 'lucide-react';

import { ButtonLink } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';
import FaqAccordion, { type FaqItem } from '@/components/marketing/FaqAccordion';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Answers to the most common questions from founders and investors using PitchPK.',
};

const FAQS: FaqItem[] = [
  {
    question: 'Does it cost anything to use PitchPK?',
    answer:
      'No. Publishing a pitch, browsing deal flow, opening a deal room and messaging are all free. There are no listing fees and no success fees.',
  },
  {
    question: 'Why do you not ask for an email address?',
    answer:
      'Your mobile number is your account. It is the identifier founders and investors in Pakistan actually use, there is no confirmation link to chase, and it keeps one person to one account. Your number is never shown to other members.',
  },
  {
    question: 'Who can see my pitch?',
    answer:
      'You choose per pitch. A public pitch is visible to every signed-in member. An investors-only pitch is visible solely to investors who have completed verification — enforced by database policy, so it is not visible even if someone guesses the link.',
  },
  {
    question: 'What does investor verification involve?',
    answer:
      'A one-time form: your fund or firm, whether you invest institutionally or personally, the sectors you back, how long you have been investing, and a short thesis. It is what founders see before they decide to talk to you.',
  },
  {
    question: 'How does a deal room start?',
    answer:
      'A verified investor opens one from a pitch. There is exactly one room per investor per pitch, so nobody ends up with duplicate threads. Both sides can send messages and attachments until either of them closes it.',
  },
  {
    question: 'Are my documents secure?',
    answer:
      'Attachments live in a private bucket that only the two members of that deal room can read, and they are served through links that expire after an hour. Nothing is on a public URL.',
  },
  {
    question: 'What does the view count on my pitch mean?',
    answer:
      'Distinct signed-in members who opened it, counted once each and recorded on the server. Your own visits are never counted, and refreshing does not inflate the number.',
  },
  {
    question: 'Does PitchPK take equity or broker the deal?',
    answer:
      'No. PitchPK introduces the two sides and hosts the conversation. Terms, due diligence, legal work and the transaction itself happen between you and the other party.',
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <Badge tone="primary">
          <HelpCircle />
          Support
        </Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Frequently asked questions
        </h1>
        <p className="text-base text-muted-foreground">
          Everything founders and investors ask before they sign up.
        </p>
      </div>

      <div className="mt-12">
        <FaqAccordion items={FAQS} />
      </div>

      <Card className="mt-10 space-y-4 bg-secondary/40 p-8 text-center">
        <h2 className="font-display text-xl font-bold">
          Still have a question?
        </h2>
        <p className="text-sm text-muted-foreground">
          Send it over and we will get back to you.
        </p>
        <ButtonLink href="/contact">Contact support</ButtonLink>
      </Card>
    </div>
  );
}
