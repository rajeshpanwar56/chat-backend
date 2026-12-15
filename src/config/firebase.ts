import { App, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from './env';

let app: App | undefined;

export function getFirebaseApp(): App | undefined {
  if (getApps().length > 0) return getApps()[0];
  if (env.FIRESTORE_EMULATOR_HOST && env.FIREBASE_PROJECT_ID) {
    return initializeApp({ projectId: env.FIREBASE_PROJECT_ID });
  }
  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    return undefined;
  }
  app = initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
  return app;
}

export function getFirebaseFirestore() {
  const firebaseApp = getFirebaseApp();
  return firebaseApp ? getFirestore(firebaseApp) : undefined;
}
