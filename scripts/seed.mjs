import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBMLPHfc3nJZndOqdy4S_Ar6bgg2yZLjoo",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "cordes-oftalmologia.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "cordes-oftalmologia",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "cordes-oftalmologia.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "257036733188",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:257036733188:web:ed603c43c2fc516d41de51"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

async function runSeed() {
  console.log('====================================================');
  console.log('🌿 CORDES Oftalmología - Script de Carga Inicial (Seed)');
  console.log('====================================================');

  let email = process.argv[2];
  let password = process.argv[3];

  if (!email || !password) {
    console.log('Ingresa las credenciales de tu usuario autorizado de Firebase:');
    email = await askQuestion('Correo electrónico: ');
    password = await askQuestion('Contraseña: ');
  }

  try {
    console.log(`\nAutenticando usuario [${email.trim()}]...`);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    console.log(`✓ Autenticado con éxito (UID: ${cred.user.uid})\n`);

    // 1. Cargar Medicamentos (58 base)
    const medsPath = path.join(process.cwd(), 'src', 'data', 'seed-medications.json');
    const meds = JSON.parse(fs.readFileSync(medsPath, 'utf-8'));
    console.log(`Cargando ${meds.length} medicamentos base en /medications...`);
    for (const med of meds) {
      await setDoc(doc(db, 'medications', med.id), med, { merge: true });
    }
    console.log(`✓ ${meds.length} medicamentos cargados exitosamente.`);

    // 2. Cargar Plantillas de Tratamiento (4 heredadas)
    const tplPath = path.join(process.cwd(), 'src', 'data', 'seed-treatment-templates.json');
    const tpls = JSON.parse(fs.readFileSync(tplPath, 'utf-8'));
    console.log(`\nCargando ${tpls.length} plantillas de tratamiento en /treatmentTemplates...`);
    for (const tpl of tpls) {
      await setDoc(doc(db, 'treatmentTemplates', tpl.id), tpl, { merge: true });
    }
    console.log(`✓ ${tpls.length} plantillas de tratamiento cargadas exitosamente.`);

    // 3. Cargar Plantillas Clínicas
    const clinPath = path.join(process.cwd(), 'src', 'data', 'seed-clinical-templates.json');
    const clin = JSON.parse(fs.readFileSync(clinPath, 'utf-8'));
    console.log(`\nCargando ${clin.length} plantillas clínicas en /clinicalTemplates...`);
    for (const c of clin) {
      await setDoc(doc(db, 'clinicalTemplates', c.id), c, { merge: true });
    }
    console.log(`✓ ${clin.length} plantillas clínicas cargadas exitosamente.`);

    // 4. Cargar Diagnósticos Iniciales
    const diagPath = path.join(process.cwd(), 'src', 'data', 'seed-diagnoses.json');
    const diags = JSON.parse(fs.readFileSync(diagPath, 'utf-8'));
    console.log(`\nCargando ${diags.length} diagnósticos en /diagnosisCatalog...`);
    for (const d of diags) {
      await setDoc(doc(db, 'diagnosisCatalog', d.id), d, { merge: true });
    }
    console.log(`✓ ${diags.length} diagnósticos cargados exitosamente.`);

    console.log('\n====================================================');
    console.log('🎉 Seed completado exitosamente y de forma IDEMPOTENTE.');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error durante el proceso de seed:', err.message);
    process.exit(1);
  }
}

runSeed();
