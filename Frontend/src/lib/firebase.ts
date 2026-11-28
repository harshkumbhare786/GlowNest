import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

function getFirebaseConfig() {
  return {
    apiKey: import.meta.env["VITE_FIREBASE_API_KEY"],
    authDomain: import.meta.env["VITE_FIREBASE_AUTH_DOMAIN"],
    projectId: import.meta.env["VITE_FIREBASE_PROJECT_ID"],
    appId: import.meta.env["VITE_FIREBASE_APP_ID"],
  };
}

function getFirebaseApp(): FirebaseApp {
  const config = getFirebaseConfig();
  if (!config.apiKey) {
    throw new Error(
      "Firebase API key is not configured. Add VITE_FIREBASE_API_KEY (and your Firebase config) to Frontend/.env.",
    );
  }
  return getApps().length > 0 ? getApp() : initializeApp(config);
}

export async function signInWithGooglePopup(): Promise<{
  idToken: string;
  name: string;
  email: string;
  avatar?: string;
}> {
  const app = getFirebaseApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const result = await signInWithPopup(auth, provider);
  const idToken = await result.user.getIdToken();

  return {
    idToken,
    name: result.user.displayName || result.user.email?.split("@")[0] || "Google User",
    email: result.user.email || "",
    ...(result.user.photoURL ? { avatar: result.user.photoURL } : {}),
  };
}
