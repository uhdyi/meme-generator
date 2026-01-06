# How to Enable Authentication in InstantDB

## The Problem
You're seeing "Authentication is not properly configured" because authentication needs to be enabled in your InstantDB dashboard.

## Step-by-Step Solution

### 1. Go to InstantDB Dashboard
1. Open your browser and go to: **https://instantdb.com/dash**
2. Log in to your InstantDB account

### 2. Select Your App
1. Find your app in the list (App ID: `36365704-633d-4cb5-ad6a-484ff0316fff`)
2. Click on it to open the app dashboard

### 3. Enable Authentication
1. Look for a section called:
   - **"Authentication"** or
   - **"Auth"** or
   - **"Security"** or
   - **"Settings"**
2. Find the authentication method options:
   - **Magic Link Authentication** (recommended)
   - **Email Authentication**
   - **Magic Codes**
3. **Enable** one of these methods (Magic Link is recommended)
4. Save the changes

### 4. Verify Setup
1. Go back to your app
2. Refresh the page
3. Try clicking "Sign In" again
4. Check the browser console (F12) - you should see the auth object with a `login` function

## What to Look For in Dashboard

The dashboard might have:
- A toggle switch to enable/disable authentication
- A dropdown to select authentication method
- Settings to configure email delivery for magic codes
- OAuth provider options (Google, GitHub, etc.)

## If You Can't Find Auth Settings

1. Check the InstantDB documentation: https://www.instantdb.com/docs/auth
2. Look for a "Settings" or "Configuration" tab in your app dashboard
3. Contact InstantDB support if the option is not visible

## Testing After Enabling

Once enabled:
1. The browser console should show an auth object with a `login` function
2. Clicking "Sign In" should work
3. You should be able to enter your email and receive a verification code

## Alternative: Use Without Auth (Temporary)

If you want to test the app without authentication:
- You can still create memes
- You can download memes
- You just won't be able to post to the feed
- Once auth is enabled, you can post memes

## Check Browser Console

After enabling auth, open the browser console (F12) and you should see:
```
Auth object: { user: null, login: function, logout: function, ... }
Login function: function login() { ... }
```

If you see `login: undefined` or `login: null`, authentication is still not properly configured.

