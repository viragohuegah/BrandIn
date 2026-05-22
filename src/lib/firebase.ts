import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth, signInWithPopup as firebaseSignInWithPopup, UserCredential } from "firebase/auth";
import { getFirestore, doc, getDocFromServer, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import firebaseConfig from "../../firebase-applet-config.json";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const isConfigValid = firebaseConfig && firebaseConfig.apiKey !== "MISSING" && firebaseConfig.apiKey !== "";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);
    storage = getStorage(app);
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
  console.warn("Firebase configuration is missing or incomplete. Fallback mode enabled.");
}

export const signInWithGoogle = async (): Promise<UserCredential | null> => {
  try {
    if (auth && isConfigValid) {
      return await firebaseSignInWithPopup(auth, googleProvider);
    }
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
  return null;
};

export { auth, db, storage };
export const googleProvider = new GoogleAuthProvider();

// Validation check as per instructions
async function testConnection() {
  if (!db) return;
  try {
    // Attempt to test connection only after a small delay to ensure networking is stable
    setTimeout(async () => {
      try {
        await getDocFromServer(doc(db!, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.warn("Firestore connection check: Client is currently offline. This might be temporary.");
        }
      }
    }, 1000);
  } catch (error) {
    // Silent catch for unexpected outer errors
  }
}

if (isConfigValid) {
  testConnection();
}
