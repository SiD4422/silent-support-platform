import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your Firebase configuration
// Replace these with your actual Firebase config from Step 3
const firebaseConfig = {
  apiKey: "AIzaSyB7mawlCesL6a3nMHC1hLEYeS5NesO0g1c",
  authDomain: "silent-support-2387d.firebaseapp.com",
  projectId: "silent-support-2387d",
  storageBucket: "silent-support-2387d.firebasestorage.app",
  messagingSenderId: "1010344139904",
  appId: "1:1010344139904:web:78b7c1080fbba83cb9da65"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export default app;