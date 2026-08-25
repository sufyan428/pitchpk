import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';

import { Badge, Card } from '@/components/ui/primitives';
import ContactForm from '@/components/marketing/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the PitchPK team.',
};

const CHANNELS = [
  {
    icon: <Mail />,
    title: 'Email',
    body: 'hello@pitchpk.app',
    href: 'mailto:hello@pitchpk.app',
  },
  {
    icon: <Clock />,
    title: 'Response time',
    body: 'Within one working day, Monday to Friday.',
  },
  {
    icon: <MapPin />,
    title: 'Where we are',
    body: 'Karachi, Lahore and Islamabad.',
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <Badge tone="primary">
          <MessageCircle />
          Contact
        </Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Talk to us
        </h1>
        <p className="mx-auto max-w-xl text-base text-muted-foreground">
          Questions about verification, a pitch, or a deal room? Send a message
          and a real person will read it.
        </p>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          {CHANNELS.map((channel) => (
            <Card key={channel.title} className="space-y-2 p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary [&_svg]:size-5">
                {channel.icon}
              </div>
              <h2 className="font-display text-sm font-bold">{channel.title}</h2>
              {channel.href ? (
                <a
                  href={channel.href}
                  className="block text-sm font-medium text-primary hover:underline"
                >
                  {channel.body}
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">{channel.body}</p>
              )}
            </Card>
          ))}
        </div>

        <div className="lg:col-span-2">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
