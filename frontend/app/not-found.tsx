'use client';

import Link from 'next/link';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center">
        <div className="font-display font-extrabold text-7xl gradient-text mb-2">404</div>
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--text-primary)' }}>
          Page not found
        </h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/" className="btn btn-primary inline-flex">
          <Home size={16} /> Back to home
        </Link>
      </div>
    </main>
  );
}