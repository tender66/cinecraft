// firebase.web.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDIZLlKWgU0Ptnsnj056dMwPiEmY066mPE",
  authDomain: "camkit-dzp090.firebaseapp.com",
  projectId: "camkit-dzp090",
  storageBucket: "camkit-dzp090.appspot.com",
  messagingSenderId: "79505391605",
  appId: "1:79505391605:web:51c809fb9e54878a342abc",
};

// Prevent multiple initializations (consistent with native file)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };