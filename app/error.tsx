'use client';

import * as React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

import { Button, ButtonLink } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Surfaces the digest so a production incident can be traced in the logs.
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <h1 className="font-display text-2xl font-extrabold">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        The page hit an unexpected error. Trying again usually clears it. If it
        keeps happening, sign out and back in.
      </p>
      {error.digest ? (
        <code className="rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">
          Reference: {error.digest}
        </code>
      ) : null}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button onClick={reset}>
          <RotateCw />
          Try again
        </Button>
        <ButtonLink href="/dashboard" variant="outline">
          Back to dashboard
        </ButtonLink>
      </div>
    </div>
  );
}
