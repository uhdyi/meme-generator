'use client';

import { useState } from 'react';
import { db } from '@/lib/instant';
import MemeCard from '@/components/MemeCard';
import Link from 'next/link';

type SortOption = 'newest' | 'most-upvoted';

export default function FeedPage() {
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Query memes - simplified query that should work with InstantDB
  const { data, isLoading, error } = db.useQuery({
    memes: {},
  });

  // Log error for debugging
  if (error) {
    console.error('InstantDB query error:', error);
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 text-center">
        <p className="text-lg text-gray-700">Loading memes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 text-center">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <p className="text-lg text-red-600 mb-2">Error loading memes.</p>
          <p className="text-sm text-gray-500 mb-4">
            {error instanceof Error ? error.message : 'Please try again.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Get memes from data - handle both array and object formats
  const memes = Array.isArray(data?.memes) 
    ? data.memes 
    : data?.memes 
    ? Object.values(data.memes) 
    : [];

  // Sort memes
  const sortedMemes = [...memes].sort((a, b) => {
    if (sortBy === 'newest') {
      const aDate = new Date(a.createdAt || 0).getTime();
      const bDate = new Date(b.createdAt || 0).getTime();
      return bDate - aDate;
    } else {
      // Sort by upvotes (we'll need to query upvotes separately or count them)
      const aUpvotes = a.upvotes?.length || 0;
      const bUpvotes = b.upvotes?.length || 0;
      return bUpvotes - aUpvotes;
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">Meme Feed</h1>
          <p className="text-lg text-white opacity-90">Discover and upvote the best memes</p>
        </div>
        <Link
          href="/create"
          onClick={(e) => {
            console.log('Create Meme link clicked, navigating to /create');
          }}
          className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          Create Meme
        </Link>
      </div>

      <div className="mb-6 flex gap-4">
        <button
          onClick={() => setSortBy('newest')}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            sortBy === 'newest'
              ? 'bg-orange-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Newest
        </button>
        <button
          onClick={() => setSortBy('most-upvoted')}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            sortBy === 'most-upvoted'
              ? 'bg-orange-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Most Upvoted
        </button>
      </div>

      {sortedMemes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <p className="text-lg text-gray-700 mb-4">No memes yet. Be the first to create one!</p>
          <Link
            href="/create"
            className="inline-block px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all"
          >
            Create Your First Meme
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedMemes.map((meme) => (
            <MemeCard key={meme.id} meme={meme} />
          ))}
        </div>
      )}
    </div>
  );
}

