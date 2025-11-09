// Import the functions you need from the SDKs you need
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBT-tj0V7ZxcpnJzHSTmni4yE2MD2eo190",
    authDomain: "hackprinceton-213dc.firebaseapp.com",
    projectId: "hackprinceton-213dc",
    storageBucket: "hackprinceton-213dc.firebasestorage.app",
    messagingSenderId: "159433470927",
    appId: "1:159433470927:web:07a4a81d46e229172958ba",
    measurementId: "G-QERWKPFQWR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);


export { app };
