'use client';

import './globals.css';

/**
 * Last-resort boundary: catches errors thrown by the root layout itself, so
 * it has to render its own <html>/<body> rather than relying on one.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center text-foreground antialiased">
        <h1 className="text-2xl font-extrabold">
          The application could not start
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          An unexpected error stopped the page from loading. Reloading usually
          fixes it.
        </p>
        {error.digest ? (
          <code className="rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">
            Reference: {error.digest}
          </code>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
