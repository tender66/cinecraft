// firebase.native.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDIZLlKWgU0Ptnsnj056dMwPiEmY066mPE",
  authDomain: "camkit-dzp090.firebaseapp.com",
  projectId: "camkit-dzp090",
  storageBucket: "camkit-dzp090.appspot.com",
  messagingSenderId: "79505391605",
  appId: "1:79505391605:web:51c809fb9e54878a342abc",
};

// Initialize Firebase app
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize auth with persistence (only initialize once)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, auth };