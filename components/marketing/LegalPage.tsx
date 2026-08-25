import { Badge } from '@/components/ui/primitives';

export type LegalSection = { heading: string; body: string[] };

/** Shared shell for the privacy and terms pages. */
export default function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Badge tone="outline">{eyebrow}</Badge>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Last updated {updated}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{intro}</p>
      </div>

      <div className="mt-12 space-y-9">
        {sections.map((section, index) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-lg font-bold">
              <span className="mr-2 text-primary">{index + 1}.</span>
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="text-sm leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
