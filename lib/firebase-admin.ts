import admin from 'firebase-admin';

/**
 * Initialize Firebase Admin SDK
 *
 * Uses service account credentials from environment variables.
 * This allows server-side code to bypass Firestore security rules.
 */
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const Timestamp = admin.firestore.Timestamp;

export { adminDb, adminAuth, Timestamp };
