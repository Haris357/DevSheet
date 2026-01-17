'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import UserProfileClient from '@/components/user-profile';

function ProfileContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const username = searchParams.get('u') || searchParams.get('username');

  useEffect(() => {
    if (!username) {
      router.replace('/');
    }
  }, [username, router]);

  if (!username) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="skeleton h-24 w-24 rounded-xl" />
      </div>
    );
  }

  return <UserProfileClient username={username} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
          <div className="skeleton h-24 w-24 rounded-xl" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
