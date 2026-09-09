import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import config from '../firebase-applet-config.json';

const app = initializeApp({
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId
});

// Initialize Firestore with the custom database ID if available
export const db = config.firestoreDatabaseId
  ? getFirestore(app, config.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);

export enum OperationType {
  GET = 'GET',
  WRITE = 'WRITE',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE'
}

export function handleFirestoreError(error: any, operation: OperationType, path: string) {
  console.error(`[Firestore Error] Operation: ${operation}, Path: ${path}`, error);
  
  let userFriendlyMessage = `Database error during ${operation.toLowerCase()} operation.`;
  if (error && typeof error === 'object') {
    if (error.code === 'permission-denied') {
      userFriendlyMessage = `Access denied for ${operation.toLowerCase()} on ${path}. Please check your login permissions.`;
    } else if (error.message) {
      userFriendlyMessage = error.message;
    }
  }
  
  const customError = new Error(userFriendlyMessage);
  (customError as any).originalError = error;
  (customError as any).code = error?.code;
  throw customError;
}

export default app;
