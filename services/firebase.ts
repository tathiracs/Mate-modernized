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

export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
