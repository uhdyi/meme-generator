'use client';

import Link from 'next/link';
import AuthButton from './AuthButton';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-3xl">🎭</span>
            <span className="text-2xl font-bold text-gray-900">Meme Generator</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/create"
              className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
            >
              Create
            </Link>
            <Link
              href="/feed"
              className="text-gray-700 hover:text-orange-500 font-medium transition-colors"
            >
              Feed
            </Link>
            <AuthButton />
          </div>
        </div>
      </div>
    </nav>
  );
}

