'use client';

import { db } from '@/lib/instant';
import UpvoteButton from './UpvoteButton';

interface MemeCardProps {
  meme: {
    id: string;
    imageData: string;
    createdAt: Date | string;
    createdBy?: string | {
      email?: string;
      id?: string;
    };
    upvotes?: Array<{
      id: string;
      userId: string;
    }> | Record<string, any>;
  };
}

export default function MemeCard({ meme }: MemeCardProps) {
  const { user } = db.useAuth();
  
  // Handle upvotes - could be array or object
  const upvotesArray = Array.isArray(meme.upvotes) 
    ? meme.upvotes 
    : meme.upvotes 
    ? Object.values(meme.upvotes) 
    : [];
  const upvoteCount = upvotesArray.length;
  const userHasUpvoted = user
    ? upvotesArray.some((upvote: any) => upvote.userId === user.id) || false
    : false;

  // Handle createdBy - could be string (id) or object
  const creatorEmail = typeof meme.createdBy === 'string' 
    ? 'Anonymous' 
    : meme.createdBy?.email || 'Anonymous';

  const imageUrl = `data:image/png;base64,${meme.imageData}`;
  const createdAt = new Date(meme.createdAt);
  const timeAgo = getTimeAgo(createdAt);

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="mb-4">
          <img
            src={imageUrl}
            alt="Meme"
            className="w-full h-auto rounded-lg"
            loading="lazy"
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-500">
              Posted by {creatorEmail} • {timeAgo}
            </p>
          </div>
          <UpvoteButton
            memeId={meme.id}
            userId={user?.id || null}
            initialUpvotes={upvoteCount}
            userHasUpvoted={userHasUpvoted}
          />
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
}

