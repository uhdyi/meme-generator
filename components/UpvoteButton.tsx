'use client';

import { useState } from 'react';
import { db } from '@/lib/instant';

interface UpvoteButtonProps {
  memeId: string;
  userId: string | null;
  initialUpvotes: number;
  userHasUpvoted: boolean;
}

export default function UpvoteButton({
  memeId,
  userId,
  initialUpvotes,
  userHasUpvoted: initialUserHasUpvoted,
}: UpvoteButtonProps) {
  const [upvoteCount, setUpvoteCount] = useState(initialUpvotes);
  const [userHasUpvoted, setUserHasUpvoted] = useState(initialUserHasUpvoted);
  const [isUpvoting, setIsUpvoting] = useState(false);

  const handleUpvote = async () => {
    if (!userId || userHasUpvoted || isUpvoting) return;

    setIsUpvoting(true);
    try {
      await db.transact([
        db.tx.upvotes[db.id()].update({
          memeId,
          userId,
          createdAt: new Date(),
        }),
      ]);
      setUpvoteCount(upvoteCount + 1);
      setUserHasUpvoted(true);
    } catch (error) {
      console.error('Error upvoting:', error);
      alert('Failed to upvote. Please try again.');
    } finally {
      setIsUpvoting(false);
    }
  };

  return (
    <button
      onClick={handleUpvote}
      disabled={!userId || userHasUpvoted || isUpvoting}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
        userHasUpvoted
          ? 'bg-green-500 text-white cursor-not-allowed'
          : userId
          ? 'bg-orange-500 text-white hover:bg-orange-600 hover:shadow-md hover:-translate-y-0.5'
          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
      }`}
    >
      <span>{userHasUpvoted ? '✓' : '↑'}</span>
      <span>{upvoteCount}</span>
    </button>
  );
}

