// TypeScript types for InstantDB entities
// These types help with type safety - InstantDB may infer schema from usage

export interface Meme {
  id: string;
  imageData: string;
  createdAt: Date;
  createdBy: string; // user id
}

export interface Upvote {
  id: string;
  memeId: string;
  userId: string;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
}

