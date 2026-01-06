# InstantDB Authentication Setup Guide

## Issue: "Failed to send verification code"

If you're getting this error, it's likely because authentication needs to be configured in your InstantDB dashboard.

## Steps to Fix

### 1. Check InstantDB Dashboard

1. Go to [InstantDB Dashboard](https://instantdb.com/dash)
2. Log in to your account
3. Select your app (ID: `36365704-633d-4cb5-ad6a-484ff0316fff`)
4. Navigate to **Settings** or **Authentication** section
5. Enable **Magic Link Authentication** or **Email Authentication**
6. Make sure authentication is enabled for your app

### 2. Check Browser Console

When you click "Send Code", open the browser console (F12) and look for:
- Error messages
- What the `login` function looks like
- Any network errors

The console will now show detailed error information.

### 3. Verify App ID

Make sure the app ID in `lib/instant.ts` matches your InstantDB app:
```typescript
const APP_ID = '36365704-633d-4cb5-ad6a-484ff0316fff';
```

### 4. Check InstantDB Documentation

Refer to the [InstantDB Auth Documentation](https://www.instantdb.com/docs/auth) for:
- How to enable authentication
- Correct API usage
- Magic link setup

## Common Issues

### Authentication Not Enabled
- **Symptom**: "Failed to send verification code" error
- **Solution**: Enable authentication in InstantDB dashboard

### Wrong API Usage
- **Symptom**: Function not found or undefined errors
- **Solution**: Check InstantDB React SDK version and API documentation

### Network Errors
- **Symptom**: CORS errors or network failures
- **Solution**: Check if InstantDB app is active and accessible

## Debugging

The updated code now logs:
- Auth object structure
- Login function details
- Full error messages
- Error stack traces

Check the browser console for these details when testing.

## Alternative: Test Without Auth

If you want to test the app without authentication first:
1. You can still create and download memes
2. You just won't be able to post to the feed
3. Once auth is working, you can post memes

