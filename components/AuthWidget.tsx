import React, { useState, useEffect } from 'react';
import { auth } from '../services/firebase';
import { signInAnonymously, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';

interface AuthWidgetProps {
  onUserChange?: (user: User | null) => void;
}

const AuthWidget: React.FC<AuthWidgetProps> = ({ onUserChange }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      onUserChange?.(currentUser);
      setLoading(false);
    }, (err) => {
      console.error("Auth change error:", err);
      setError("Failed to initialize authentication.");
      setLoading(false);
    });

    return unsubscribe;
  }, [onUserChange]);

  const handleSignInAnonymously = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error(err);
      setError("Unable to initialize local guest session.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignInGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setError("Google authentication was cancelled or failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <svg className="animate-spin h-3.5 w-3.5 text-wealth-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        Syncing Memory...
      </div>
    );
  }

  if (user) {
    const isAnonymous = user.isAnonymous;
    return (
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="flex items-center gap-1.5 justify-end">
            <span className="w-1.5 h-1.5 rounded-full bg-wealth-500 animate-pulse"></span>
            <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">
              {isAnonymous ? "Local & Guest Memory Mode" : "Online Database Connected"}
            </span>
          </div>
          <span className="text-[9px] text-gray-500 block">
            {isAnonymous ? "Cloud storage is partial" : user.email}
          </span>
        </div>

        {isAnonymous ? (
          <button
            onClick={handleSignInGoogle}
            className="text-[10px] bg-wealth-600 hover:bg-wealth-500 text-white font-bold py-1 px-2.5 rounded transition-colors flex items-center gap-1 shrink-0"
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.985 0-.743-.08-1.3-.176-1.857H12.24z"/></svg>
            Link Google
          </button>
        ) : (
          <button
            onClick={handleSignOut}
            className="text-[10px] border border-gray-300 dark:border-deep-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-deep-900 py-1 px-2 rounded shrink-0 transition-all font-semibold"
          >
            Disconnect
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-[10px] text-red-500 mr-2">{error}</span>}
      <button
        onClick={handleSignInAnonymously}
        className="text-[10px] bg-gray-100 hover:bg-gray-200 dark:bg-deep-800 dark:hover:bg-deep-700 text-gray-700 dark:text-gray-350 px-2 py-1 rounded transition-colors font-bold"
      >
        Guest Offline Mode
      </button>
      <button
        onClick={handleSignInGoogle}
        className="text-[10px] bg-wealth-600 hover:bg-wealth-500 text-white font-bold py-1 px-2.5 rounded transition-colors flex items-center gap-1 outline-none shadow-md"
      >
        Sign In / Cloud Sync
      </button>
    </div>
  );
};

export default AuthWidget;
