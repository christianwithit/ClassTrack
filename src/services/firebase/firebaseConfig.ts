import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { Config } from '../../constants/config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;

export const initializeFirebase = (): { app: FirebaseApp; auth: Auth; firestore: Firestore } | null => {
  // Check if Firebase is configured
  if (!Config.FIREBASE_CONFIG.apiKey) {
    console.log('Firebase not configured. Running in offline-only mode.');
    return null;
  }

  try {
    if (!app) {
      app = initializeApp(Config.FIREBASE_CONFIG);
      auth = getAuth(app);
      firestore = getFirestore(app);
      console.log('Firebase initialized successfully');
    }
    if (app && auth && firestore) {
      return { app, auth, firestore };
    }
    return null;
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
    return null;
  }
};

export const getFirebaseAuth = (): Auth | null => {
  if (!auth) {
    const firebase = initializeFirebase();
    return firebase?.auth || null;
  }
  return auth;
};

export const getFirebaseFirestore = (): Firestore | null => {
  if (!firestore) {
    const firebase = initializeFirebase();
    return firebase?.firestore || null;
  }
  return firestore;
};

export const isFirebaseConfigured = (): boolean => {
  return !!Config.FIREBASE_CONFIG.apiKey;
};
