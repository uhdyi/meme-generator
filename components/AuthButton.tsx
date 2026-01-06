'use client';

import { useState } from 'react';
import { db } from '@/lib/instant';

export default function AuthButton() {
  // InstantDB uses useAuth for user state and db.auth for auth methods
  const authHook = db.useAuth();
  const { user } = authHook || {};
  
  // Log to see what's available
  console.log('=== AUTH DEBUG INFO ===');
  console.log('User:', user);
  console.log('Auth hook:', authHook);
  console.log('Auth hook keys:', authHook ? Object.keys(authHook) : 'null');
  console.log('DB object:', db);
  console.log('DB keys:', db ? Object.keys(db) : 'null');
  console.log('DB auth methods:', db.auth);
  console.log('DB auth keys:', db.auth ? Object.keys(db.auth) : 'null');
  console.log('db.auth.sendMagicCode:', db.auth?.sendMagicCode);
  console.log('db.auth.verifyMagicCode:', db.auth?.verifyMagicCode);
  console.log('authHook.verifyMagicCode:', authHook?.verifyMagicCode);
  console.log('authHook.verify:', authHook?.verify);
  console.log('authHook.login:', authHook?.login);
  console.log('======================');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    // Check if db.auth.sendMagicCode is available
    if (!db.auth || !db.auth.sendMagicCode) {
      console.error('db.auth.sendMagicCode is not available');
      console.error('db.auth:', db.auth);
      alert(
        'Authentication API is not available.\n\n' +
        'Please check:\n' +
        '1. Your InstantDB app is active\n' +
        '2. You have the latest @instantdb/react package\n' +
        '3. Check browser console for more details'
      );
      return;
    }

    setIsLoading(true);
    try {
      console.log('Attempting to send magic code to:', email);
      
      // InstantDB Magic Code authentication - email needs to be in body
      await db.auth.sendMagicCode({ email });
      console.log('Magic code sent successfully');
      
      // Show code input after successful send
      setShowCodeInput(true);
    } catch (error) {
      console.error('Send magic code error details:', error);
      
      // Better error message extraction
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null) {
        // Try to extract message from error object
        errorMessage = (error as any).message || (error as any).error || JSON.stringify(error);
      } else {
        errorMessage = String(error);
      }
      
      console.error('Error message:', errorMessage);
      console.error('Error type:', typeof error);
      console.error('Error constructor:', error?.constructor?.name);
      console.error('Full error object:', error);
      console.error('Stringified error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      
      alert(`Failed to send verification code.\n\nError: ${errorMessage}\n\nPlease check the browser console (F12) for more details.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || code.length !== 6) return;

    // Use the correct method name: signInWithMagicCode
    if (!db.auth || !db.auth.signInWithMagicCode) {
      console.error('db.auth.signInWithMagicCode is not available');
      console.error('db.auth:', db.auth);
      console.error('Available methods:', db.auth ? Object.keys(db.auth) : 'null');
      alert('Authentication API is not available. Please check the browser console.');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Attempting to verify magic code:', code, 'for email:', email);
      
      // InstantDB Magic Code verification - use signInWithMagicCode
      await db.auth.signInWithMagicCode({ email, code });
      console.log('Magic code verified successfully');
      
      // Close modal on success
      setShowModal(false);
      setShowCodeInput(false);
      setEmail('');
      setCode('');
    } catch (error) {
      console.error('Code verification error details:', error);
      
      // Better error message extraction
      let errorMessage = 'Unknown error';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null) {
        errorMessage = (error as any).message || (error as any).error || JSON.stringify(error);
      } else {
        errorMessage = String(error);
      }
      
      console.error('Error message:', errorMessage);
      console.error('Error type:', typeof error);
      console.error('Full error object:', error);
      console.error('Stringified error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      
      alert(`Invalid verification code.\n\nError: ${errorMessage}\n\nPlease check the browser console (F12) for more details.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // InstantDB logout - use signOut
      if (db.auth?.signOut) {
        await db.auth.signOut();
      } else {
        console.error('db.auth.signOut is not available');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-700">Signed in as {user.email}</span>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="px-4 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
      >
        Sign In
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Sign In</h2>
            
            {!showCodeInput ? (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                    placeholder="your@email.com"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 px-4 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? 'Sending...' : 'Send Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEmail('');
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCodeSubmit} className="space-y-4">
                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    maxLength={6}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 text-center text-2xl tracking-widest"
                    placeholder="000000"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Enter the 6-digit code sent to {email}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isLoading || code.length !== 6}
                    className="flex-1 px-4 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? 'Verifying...' : 'Verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCodeInput(false);
                      setCode('');
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

