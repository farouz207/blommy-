// firebase/config.js
// VOTRE CONFIGURATION FIREBASE

const firebaseConfig = {
    apiKey: "AIzaSyC21VjOpXVrY2UmKnrPoZouGcbefd-vnDk",
    authDomain: "mini-jeux-c1247.firebaseapp.com",
    projectId: "mini-jeux-c1247",
    storageBucket: "mini-jeux-c1247.firebasestorage.app",
    messagingSenderId: "851143809499",
    appId: "1:851143809499:web:01d10c28e06b35d6d12ffe",
    measurementId: "G-4P2N24Y1M7"
};

// Initialisation Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics, firebaseConfig };