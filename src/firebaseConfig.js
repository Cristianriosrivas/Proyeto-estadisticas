// src/firebaseConfig.js

// Importa funciones necesarias de Firebase
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getAnalytics } from 'firebase/analytics'
import { getStorage } from 'firebase/storage' // ⬅️ Agregado para Firebase Storage

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDuBbp11nvKvfrhBHo8Af-7pG6EIT0Ci_4",
  authDomain: "football-statistics1.firebaseapp.com",
  projectId: "football-statistics1",
  storageBucket: "football-statistics1.firebasestorage.app",
  messagingSenderId: "294273839209",
  appId: "1:294273839209:web:1d1634fc1ecb448f11b2f8"
};


// Inicializa la app
const app = initializeApp(firebaseConfig)
const analytics = getAnalytics(app)

// Exporta servicios de Firebase
const db = getFirestore(app)
const auth = getAuth(app)
const storage = getStorage(app) // ⬅️ Exportamos Storage también

export { db, auth, storage }

export const ADMIN_EMAIL = 'cristian.david.rios@correounivalle.edu.co'
