import React from 'react';
import { Cloud, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useFirebaseAuth } from '../../context/FirebaseAuthContext';
import { useDetox } from '../../context/DetoxContext';

interface GoogleAccountControlProps {
  variant: 'sidebar' | 'header';
}

export const GoogleAccountControl: React.FC<GoogleAccountControlProps> = ({ variant }) => {
  const { authReady, user, authBusy, authError, signInWithGoogle, signOut } = useFirebaseAuth();
  const { cloudSyncState, syncNow, notify } = useDetox();

  if (!authReady) {
    return null;
  }

  const handleSignIn = async () => {
    const signedIn = await signInWithGoogle();
    if (signedIn) {
      notify(`Signed in as ${signedIn.displayName ?? signedIn.email ?? 'Google user'}`);
    } else if (authError) {
      notify(authError);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    notify('Signed out — local device rules remain saved');
  };

  if (variant === 'header') {
    if (!user) {
      return (
        <button
          type="button"
          onClick={() => void handleSignIn()}
          disabled={authBusy}
          title="Sign in with Google"
          className="h-8 px-2.5 sm:px-3 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-white/80 dark:bg-[#131918] hover:border-[#1E5E4B]/50 dark:hover:border-[#7EC0AA]/50 text-[#111417] dark:text-[#F1F5F3] text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
        >
          <LogIn className="w-3.5 h-3.5 text-[#1E5E4B] dark:text-[#7EC0AA]" />
          <span className="hidden sm:inline">{authBusy ? 'Signing in...' : 'Google Sign-In'}</span>
        </button>
      );
    }

    return (
      <div className="lg:hidden inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void syncNow()}
          title={`Synced to ${user.email ?? 'Google'} — tap to sync`}
          className="h-8 px-2.5 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-white/80 dark:bg-[#131918] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-full object-cover"
            />
          ) : (
            <Cloud className="w-3.5 h-3.5 text-[#1E5E4B] dark:text-[#7EC0AA]" />
          )}
          <span className="hidden sm:inline max-w-[96px] truncate">
            {user.displayName?.split(' ')[0] ?? 'Synced'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          aria-label="Sign out"
          title="Sign out"
          className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  // Sidebar variant
  if (!user) {
    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => void handleSignIn()}
          disabled={authBusy}
          className="w-full h-9 px-3 rounded-xl border border-[#DCE0E4] dark:border-[#25312E] bg-white dark:bg-[#131918] hover:border-[#1E5E4B]/50 dark:hover:border-[#7EC0AA]/50 text-[#111417] dark:text-[#F1F5F3] text-[12.5px] font-medium flex items-center gap-2.5 cursor-pointer disabled:opacity-60 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.15H1.01v3.14C3.02 21.15 7.19 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.02 14.02A7.18 7.18 0 0 1 4.64 12c0-.7.13-1.38.38-2.02V6.84H1.01A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.01 5.16l4.01-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.02 2.85 1.01 6.84l4.01 3.14C6 6.94 8.75 4.75 12 4.75Z"
            />
          </svg>
          <span className="truncate">{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
        </button>
        {authError && (
          <p className="text-[11px] text-amber-700 dark:text-amber-300 px-1 leading-snug">
            {authError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E2E5E8] dark:border-[#232D2B] bg-white dark:bg-[#131918] p-2.5 space-y-2">
      <div className="flex items-center gap-2.5 min-w-0">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName ?? 'Profile'}
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE] text-[11px] font-bold flex items-center justify-center shrink-0">
            {(user.displayName ?? user.email ?? 'S').slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-[#111417] dark:text-[#F1F5F3] truncate">
            {user.displayName ?? 'Google Account'}
          </p>
          <p className="text-[10.5px] text-[#66707A] dark:text-[#8FA09B] truncate">
            {cloudSyncState === 'syncing'
              ? 'Syncing...'
              : cloudSyncState === 'synced'
              ? 'Cloud backup synced'
              : user.email}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void syncNow()}
          className="flex-1 h-7 px-2 rounded-lg bg-[#F4F5F6] dark:bg-[#192220] hover:bg-[#E8EBEE] dark:hover:bg-[#222D2B] text-[11px] font-medium text-[#111417] dark:text-[#E5ECE9] inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${cloudSyncState === 'syncing' ? 'animate-spin' : ''}`} />
          Sync
        </button>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="h-7 px-2.5 rounded-lg text-[11px] font-medium text-[#555D66] dark:text-[#98A6A2] hover:bg-[#ECEEF0] dark:hover:bg-white/5 inline-flex items-center gap-1 cursor-pointer"
        >
          <LogOut className="w-3 h-3" />
          Out
        </button>
      </div>
    </div>
  );
};
