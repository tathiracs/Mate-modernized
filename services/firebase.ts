import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDjcsgWUSQUR0DG2naQxK5A0eY5rKog_wY",
    authDomain: "mate-web-5c4e9.firebaseapp.com",
    projectId: "mate-web-5c4e9",
    storageBucket: "mate-web-5c4e9.firebasestorage.app",
    messagingSenderId: "440992779780",
    appId: "1:440992779780:web:e027c719111c9e505aaf51"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);

// Initialize Firestore with settings to avoid "offline" errors in some envs
export const db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
});

// Enable Offline Persistence
import { enableIndexedDbPersistence } from "firebase/firestore";
enableIndexedDbPersistence(db).catch((err) => {
    if (err.code == 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one tab at a a time.
        console.warn("Firestore persistence failed: Multiple tabs open");
    } else if (err.code == 'unimplemented') {
        // The current browser does not support all of the features required to enable persistence
        console.warn("Firestore persistence not supported");
    }
});

export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
