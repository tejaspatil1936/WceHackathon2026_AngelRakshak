import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDUcgVwhAeMRYr57I5ZbizIsZvVZtvDqBk",
  authDomain: "newapp-2c597.firebaseapp.com",
  projectId: "newapp-2c597",
  storageBucket: "newapp-2c597.firebasestorage.app",
  messagingSenderId: "880082219668",
  appId: "1:880082219668:web:8baf9071b8d738993f7a81",
  measurementId: "G-QV673W0ZZD",
  databaseURL: "https://newapp-2c597-default-rtdb.firebaseio.com",
};

// Check if Firebase app is already initialized
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize other Firebase services
const db = getFirestore(app);
const database = getDatabase(app);
const auth = getAuth(app);
const analytics = typeof window !== "undefined" && getAnalytics(app);

export { app, auth, db, database, analytics };