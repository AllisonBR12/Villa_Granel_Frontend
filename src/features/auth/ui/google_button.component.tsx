'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/shared/ui/button.component';

export function GoogleButton() {
  const router = useRouter();

  return (
    <Button
      variant="secondary"
      full_width
      onClick={() => router.push('/complete-profile')}
    >
      Continuar con Google
    </Button>
  );
}
