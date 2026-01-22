'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { logout } from '@/lib/slices/authSlice';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/home" className="text-xl font-bold text-gray-900 dark:text-white">
              PropertyHub
            </Link>
            <div className="hidden md:flex items-center space-x-4">
              <Link
                href="/home"
                className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
              >
                Properties
              </Link>
              {user && user.role !== 'user' && (
                <Link
                  href="/properties/my-properties"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
                >
                  My Properties
                </Link>
              )}
              {user && user.role !== 'user' && (
                <Link
                  href="/properties/new"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
                >
                  Add Property
                </Link>
              )}
              {user && user.role === 'admin' && (
                <Link
                  href="/admin/users"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
                >
                  Users
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:inline">
                {user.name}
              </span>
            )}
            <Button onClick={handleLogout} variant="outline" size="sm">
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

