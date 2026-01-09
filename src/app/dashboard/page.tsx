'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/Icons';

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/upload');
  }, [router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <Icons.logo className="h-16 w-16 animate-spin text-primary" />
    </div>
  );
}
