'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/hooks';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Check authentication status
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      
      if (token || isAuthenticated) {
        router.push('/home');
      } else {
        router.push('/login');
      }
    }
  }, [router, isAuthenticated]);

  return null; // This page just redirects
}
