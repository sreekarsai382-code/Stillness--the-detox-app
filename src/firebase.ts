import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { DetoxState } from './types/detox';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function ensureUserAccountDoc(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName ?? 'Stillness Member').slice(0, 120);
    const email = (user.email ?? '').slice(0, 200);
    const photoUrl = (user.photoURL ?? '').slice(0, 500);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        photoUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        email,
        photoUrl,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudWorkspace(uid: string): Promise<Partial<DetoxState> | null> {
  const path = `users/${uid}/workspace/primary`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'workspace', 'primary'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      dailyGoalMinutes:
        typeof data.dailyGoalMinutes === 'number' ? data.dailyGoalMinutes : undefined,
      streakDays: typeof data.streakDays === 'number' ? data.streakDays : undefined,
      graceDaysRemaining:
        typeof data.graceDaysRemaining === 'number' ? data.graceDaysRemaining : undefined,
      theme: data.theme === 'dark' || data.theme === 'light' ? data.theme : undefined,
      apps: Array.isArray(data.apps) ? data.apps : undefined,
      domains: Array.isArray(data.domains) ? data.domains : undefined,
      schedules: Array.isArray(data.schedules) ? data.schedules : undefined,
      friction: data.friction && typeof data.friction === 'object' ? data.friction : undefined,
      bedtime: data.bedtime && typeof data.bedtime === 'object' ? data.bedtime : undefined,
      sessions: Array.isArray(data.sessions) ? data.sessions : undefined,
      intercepts: Array.isArray(data.intercepts) ? data.intercepts : undefined,
      dailySeries: Array.isArray(data.dailySeries) ? data.dailySeries : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudWorkspace(uid: string, state: DetoxState): Promise<void> {
  const path = `users/${uid}/workspace/primary`;
  const ref = doc(db, 'users', uid, 'workspace', 'primary');
  try {
    const mutableFields = {
      dailyGoalMinutes: Math.max(15, Math.min(720, Math.round(state.dailyGoalMinutes))),
      streakDays: Math.max(0, Math.min(36500, Math.round(state.streakDays))),
      graceDaysRemaining: Math.max(0, Math.min(30, Math.round(state.graceDaysRemaining))),
      theme: state.theme === 'dark' ? 'dark' : 'light',
      apps: state.apps.slice(0, 50),
      domains: state.domains.slice(0, 50),
      schedules: state.schedules.slice(0, 25),
      friction: state.friction,
      bedtime: state.bedtime,
      sessions: state.sessions.slice(0, 50),
      intercepts: state.intercepts.slice(0, 60),
      dailySeries: state.dailySeries.slice(0, 14),
      updatedAt: serverTimestamp(),
    };
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { ownerId: uid, ...mutableFields });
    } else {
      await updateDoc(ref, mutableFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
