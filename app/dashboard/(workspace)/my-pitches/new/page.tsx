import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { PageHeader } from '@/components/ui/primitives';
import PitchForm from '@/components/dashboard/PitchForm';

export const metadata: Metadata = { title: 'New pitch' };

export default function NewPitchPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/my-pitches"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to my pitches
      </Link>

      <PageHeader
        title="Create your pitch"
        description="Investors skim dozens of these. Be specific about the numbers and concrete about the plan."
      />

      <PitchForm mode="create" />
    </div>
  );
}
