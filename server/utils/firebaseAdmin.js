import admin from 'firebase-admin';
import { problem } from '../order-service.js';

let initialized = false;

function ensureFirebaseAdmin() {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return true;
  }

  let credential = null;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (typeof serviceAccount.private_key === 'string') {
        serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
      }
      credential = admin.credential.cert(serviceAccount);
    } catch (err) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err.message);
      return false;
    }
  } else if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  if (!credential) {
    return false;
  }

  admin.initializeApp({ credential });
  initialized = true;
  return true;
}

export function isFirebaseAdminConfigured() {
  return ensureFirebaseAdmin();
}

export async function verifyFirebaseIdToken(idToken) {
  if (!ensureFirebaseAdmin()) {
    throw problem(503, 'Firebase authentication is not configured on the server.');
  }
  return admin.auth().verifyIdToken(idToken);
}
