import Link from 'next/link';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

const COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'About PitchPK', href: '/about' },
      { label: 'How it works', href: '/what-is-pitchpk' },
      { label: 'For investors', href: '/signup?role=investor' },
      { label: 'For founders', href: '/signup?role=pitcher' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Frequently asked questions', href: '/faq' },
      { label: 'Contact support', href: '/contact' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of service', href: '/terms' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-display text-lg font-extrabold text-primary-foreground">
                P
              </span>
              <span className="font-display text-2xl font-bold text-primary">
                Pitch<span className="text-accent">PK</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Direct access between Pakistan&rsquo;s founders and the people who
              fund them — structured pitches, verified investors, and private
              deal rooms.
            </p>
            <p className="flex w-fit items-center gap-2 rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary">
              <ShieldCheck className="size-4" />
              Verified investor network
            </p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.heading} aria-labelledby={`footer-${column.heading}`}>
              <h2
                id={`footer-${column.heading}`}
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                {column.heading}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-foreground/80 transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Get in touch
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                Karachi, Lahore &amp; Islamabad
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-primary" />
                <a
                  href="mailto:hello@pitchpk.app"
                  className="font-medium text-foreground/90 hover:underline"
                >
                  hello@pitchpk.app
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} PitchPK. Built for Pakistan&rsquo;s
            founders.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-primary">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-primary">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
