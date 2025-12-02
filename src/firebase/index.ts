'use client';

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

import { firebaseConfig } from './config';
import {
  useAuth,
  useFirebase,
  useFirebaseApp,
  useFirestore,
} from './provider';
import { useUser } from './auth/use-user';

export function initializeFirebase(): {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
} {
  const isInitialized = getApps().length > 0;
  const firebaseApp = isInitialized
    ? getApps()[0]
    : initializeApp(firebaseConfig);
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);
  return { firebaseApp, auth, firestore };
}

export { useAuth, useFirebase, useFirebaseApp, useFirestore, useUser };
