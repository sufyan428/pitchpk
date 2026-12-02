import Link from 'next/link';

const COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'How it works', href: '/what-is-pitchpk' },
      { label: 'About', href: '/about' },
      { label: 'For founders', href: '/signup?role=pitcher' },
      { label: 'For investors', href: '/signup?role=investor' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'FAQ', href: '/faq' },
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-sidebar">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                P
              </span>
              <span className="text-lg font-bold tracking-tight text-foreground">
                Pitch<span className="text-primary">PK</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Structured pitches and private deal rooms for Pakistani founders and investors.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-7 md:justify-self-end md:gap-16">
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
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-sidebar-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} PitchPK. Karachi, Lahore, and Islamabad.</p>
          <a href="mailto:hello@pitchpk.app" className="hover:text-foreground">
            hello@pitchpk.app
          </a>
        </div>
      </div>
    </footer>
  );
}
