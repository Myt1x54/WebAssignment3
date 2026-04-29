'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      router.push(user.role === 'admin' ? '/dashboard/admin' : '/dashboard/agent');
      return;
    }

    setIsMounted(true);
  }, [router]);

  // Keep server and first client render identical to avoid hydration mismatch.
  if (!isMounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
      <div className="text-center text-white max-w-md mx-auto">
        <h1 className="text-4xl font-bold mb-4">Property Dealer CRM</h1>
        <p className="text-xl mb-8 text-blue-100">
          Manage your real estate leads efficiently and grow your business
        </p>

        <div className="flex gap-4 flex-col">
          <Link
            href="/login"
            className="btn btn-primary text-white text-center py-3 rounded-lg hover:bg-blue-700"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="bg-white text-blue-600 font-medium py-3 rounded-lg hover:bg-blue-50 text-center"
          >
            Sign Up
          </Link>
        </div>

        <p className="text-blue-200 mt-8 text-sm">
          Demo admin account: admin@crm.com / password123<br />
          Demo agent account: agent@crm.com / password123
        </p>
      </div>
    </div>
  );
}
