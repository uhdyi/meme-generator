# Meme Generator - Full Stack App with Next.js & InstantDB

A full-stack meme generator application where users can create memes, post them, and upvote their favorites.

## Features

- 🎨 **Meme Creation**: Upload images or choose from templates, add customizable text overlays
- 📱 **User Authentication**: Magic link authentication with 6-digit verification code
- 📊 **Meme Feed**: Browse and upvote memes posted by other users
- ⚡ **Real-time Updates**: InstantDB provides real-time synchronization across all clients
- 🎯 **Clean Design**: Minimalist, modern UI with smooth animations

## Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **InstantDB** (Database & Real-time sync)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
/
├── app/
│   ├── layout.tsx          # Root layout with Navbar
│   ├── page.tsx            # Home page (redirects to /create)
│   ├── create/
│   │   └── page.tsx        # Meme creation page
│   ├── feed/
│   │   └── page.tsx        # Meme feed page
│   └── globals.css         # Global styles
├── components/
│   ├── MemeCanvas.tsx      # Canvas component for meme editing
│   ├── ImageSelector.tsx   # Image upload & template gallery
│   ├── TextControls.tsx    # Text styling controls
│   ├── TextElementList.tsx # List of text elements
│   ├── AuthButton.tsx      # Authentication UI
│   ├── Navbar.tsx          # Navigation bar
│   ├── MemeCard.tsx        # Meme card for feed
│   └── UpvoteButton.tsx    # Upvote button component
├── lib/
│   └── instant.ts          # InstantDB initialization
├── instant.schema.ts       # InstantDB schema definition
└── public/
    └── assets/             # Template images
```

## InstantDB Configuration

The app is configured with InstantDB app ID: `36365704-633d-4cb5-ad6a-484ff0316fff`

### Database Schema

- **memes**: Stores meme posts with base64 image data
- **upvotes**: Tracks individual upvotes (one per user per meme)
- **users**: User accounts managed by InstantDB auth

## Authentication

The app uses InstantDB's built-in authentication with magic link:
1. User enters email address
2. Receives 6-digit verification code
3. Enters code to sign in

**Note**: You may need to adjust the authentication API calls in `components/AuthButton.tsx` based on your InstantDB React SDK version. The current implementation assumes:
- `login(email)` - sends verification code
- `login(email, code)` - verifies code and signs in

## Features in Detail

### Create Meme Page (`/create`)
- Upload your own image or choose from templates
- Add multiple text overlays with customizable:
  - Font size (20-100px)
  - Text color
  - Border/stroke color
- Drag text elements to position them
- Download meme as PNG
- Post meme to feed (requires authentication)

### Feed Page (`/feed`)
- View all posted memes
- Sort by newest or most upvoted
- Upvote memes (one vote per user per meme)
- Real-time updates when new memes are posted or upvoted

## Development Notes

- The app uses client components (`'use client'`) for interactivity
- Canvas operations require client-side rendering
- InstantDB queries are reactive and update automatically
- Images are stored as base64 strings in InstantDB

## Troubleshooting

### npm install fails
If you encounter permission errors during `npm install`, try:
- Using `sudo npm install` (not recommended)
- Fixing npm permissions: `npm config set prefix ~/.npm-global`
- Using a different Node version manager

### InstantDB Connection Issues
- Verify your app ID is correct in `lib/instant.ts`
- Check that your InstantDB app is active
- Ensure you have the correct InstantDB React SDK version

### Authentication Not Working
- Check the InstantDB React SDK documentation for the correct auth API
- Verify magic link is enabled in your InstantDB app settings
- Check browser console for error messages

## License

MIT

