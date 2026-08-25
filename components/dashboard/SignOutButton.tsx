'use client';

import { LogOut } from 'lucide-react';
import { useSession } from '@/components/providers/session-provider';
import { Button } from '@/components/ui/button';

export default function SignOutButton() {
  const { signOut } = useSession();

  return (
    <Button variant="ghost" size="sm" onClick={signOut}>
      <LogOut />
      Sign out
    </Button>
  );
}
