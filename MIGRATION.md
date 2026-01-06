# Migration Notes

## Old Files

The following files from the original vanilla JavaScript implementation are still present but can be removed after confirming the Next.js app works:

- `index.html` - Original HTML (replaced by Next.js pages)
- `script.js` - Original JavaScript (converted to React components)
- `styles.css` - Original CSS (converted to Tailwind CSS in components)

The `assets/` directory has been copied to `public/assets/` for Next.js static file serving.

## Key Changes

1. **Vanilla JS → React Components**: All functionality has been converted to React components with hooks
2. **File-based Routing**: Using Next.js App Router instead of single-page app
3. **Styling**: Converted to Tailwind CSS classes (maintains original design aesthetic)
4. **Database**: Added InstantDB for persistence and real-time updates
5. **Authentication**: Added user authentication with magic link

## Next Steps

1. Install dependencies: `npm install`
2. Run dev server: `npm run dev`
3. Test authentication flow
4. Test meme creation and posting
5. Test feed and upvoting
6. Remove old files once everything works

## Potential Adjustments Needed

### InstantDB Auth API
The authentication implementation in `components/AuthButton.tsx` uses:
- `login(email)` to send code
- `login(email, code)` to verify

You may need to adjust these calls based on your InstantDB React SDK version. Check the [InstantDB documentation](https://instantdb.com/docs) for the correct API.

### InstantDB Query Syntax
The query structure in `app/feed/page.tsx` may need adjustment based on your InstantDB version. The current structure assumes:
```javascript
{
  memes: {
    $: { orderBy: { createdAt: 'desc' } },
    createdBy: {},
    upvotes: {},
  }
}
```

### Transaction Syntax
The transaction calls use:
```javascript
db.transact([
  db.tx.memes[db.id()].update({...})
])
```

Verify this matches your InstantDB React SDK version.

