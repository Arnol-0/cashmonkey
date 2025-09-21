// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCM-nLRYxACZzm9-2OiUsSWbjN66laByNA",
  authDomain: "cashmonkey-eb9df.firebaseapp.com",
  projectId: "cashmonkey-eb9df",
  storageBucket: "cashmonkey-eb9df.firebasestorage.app",
  messagingSenderId: "210049454384",
  appId: "1:210049454384:web:f3cc30c35c2488a84638f5",
  measurementId: "G-JD7HBLDQRD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Export the app instance
export default app;