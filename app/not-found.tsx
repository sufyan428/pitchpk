import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="brand-glow flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Compass className="size-7" />
      </span>
      <p className="font-display text-5xl font-extrabold text-primary">404</p>
      <h1 className="font-display text-2xl font-extrabold">Page not found</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        This page does not exist, or it belongs to something you do not have
        access to.
      </p>
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/dashboard" variant="outline">
          Go to dashboard
        </ButtonLink>
      </div>
    </div>
  );
}
