// app/firebase/firestore.js
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDIZLlKWgU0Ptnsnj056dMwPiEmY066mPE",
  authDomain: "camkit-dzp090.firebaseapp.com",
  projectId: "camkit-dzp090",
  storageBucket: "camkit-dzp090.appspot.com",
  messagingSenderId: "79505391605",
  appId: "1:79505391605:web:51c809fb9e54878a342abc",
};

const app = initializeApp(firebaseConfig, 'firestore-app');
export const db = getFirestore(app);

// Exporter aussi les fonctions Firestore
export {collection, addDoc };

console.log('🔥 Firestore DB created successfully:', !!db);