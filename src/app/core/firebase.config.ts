import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyAQoE3V6fwQZuhzP-Xr3EgtyrPjjm12yGY",
  authDomain: "anifriend-app.firebaseapp.com",
  projectId: "anifriend-app",
  storageBucket: "anifriend-app.firebasestorage.app",
  messagingSenderId: "190243685121",
  appId: "1:190243685121:web:af972f4d757d1e1ab41100",
  measurementId: "G-QNW1CFMYY2"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
