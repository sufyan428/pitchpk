import type { Metadata } from 'next';
import { Building2, HeartHandshake, ShieldCheck, Target } from 'lucide-react';

import { ButtonLink } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Why PitchPK exists: a structured, verified place for Pakistani founders and investors to find each other.',
};

const VALUES = [
  {
    icon: <Target />,
    title: 'Structure over noise',
    body: 'Every pitch answers the same questions in the same order, so investors can compare ventures instead of decoding a dozen different deck formats.',
  },
  {
    icon: <ShieldCheck />,
    title: 'Verification before access',
    body: 'Investors state who they are, what they invest in, and how long they have been doing it before any founder shares confidential numbers with them.',
  },
  {
    icon: <HeartHandshake />,
    title: 'Free where it matters',
    body: 'Publishing a pitch, opening a deal room, and talking to an investor cost nothing. Early-stage founders should not pay to be discovered.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <Badge tone="primary">
          <Building2 />
          About PitchPK
        </Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Capital should not depend on who you already know
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground">
          Pakistan produces more credible founders every year than its funding
          networks can reach. Most introductions still happen through personal
          contacts, which quietly filters out anyone outside a handful of
          circles. PitchPK replaces that filter with a public, structured process.
        </p>
      </div>

      <Card className="mt-14 space-y-4 p-8 sm:p-10">
        <h2 className="font-display text-2xl font-bold">What we are building</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A marketplace where a founder in Multan and a founder in Karachi get
          the same shot at the same investor. Founders publish a structured
          pitch: the problem, the plan, the ask, the equity, and the traction.
          Verified investors browse that deal flow, and when something looks
          right, they open a private room and talk directly.
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Confidentiality is not a promise on a marketing page here. Pitches
          marked investors-only are invisible to everyone else at the database
          level, deal rooms are readable only by their two participants, and
          attachments are served through links that expire.
        </p>
      </Card>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {VALUES.map((value) => (
          <Card key={value.title} className="space-y-3 p-7">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary [&_svg]:size-5">
              {value.icon}
            </div>
            <h3 className="font-display text-base font-bold">{value.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {value.body}
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-14 rounded-xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
        <h2 className="font-display text-3xl font-bold">
          Ready to take your venture further?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-primary-foreground/85">
          Join as a founder to publish your first pitch, or as an investor to see
          what is raising right now.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink
            href="/signup?role=pitcher"
            size="lg"
            className="bg-card text-primary hover:brightness-95"
          >
            Start pitching
          </ButtonLink>
          <ButtonLink
            href="/signup?role=investor"
            size="lg"
            variant="ghost"
            className="border border-primary-foreground/25 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            Join as an investor
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
