import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

const sa = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
if (getApps().length === 0) {
  initializeApp({ credential: cert(JSON.parse(fs.readFileSync(sa, 'utf8'))) });
}
const auth = getAuth();
const db = getFirestore();

const email = process.argv[2] || 'estudiante.prueba@jossbell.test';
const password = process.argv[3] || process.env.TEST_STUDENT_PASSWORD;
const fullName = 'Estudiante de Prueba';

if (!password) {
  console.error('❌ Proporciona una contraseña: node scripts/create-test-student.mjs <email> <password>');
  console.error('   O define TEST_STUDENT_PASSWORD en tu entorno.');
  process.exit(1);
}

let uid;
try {
  const user = await auth.createUser({
    email,
    password,
    displayName: fullName,
    emailVerified: true,
  });
  uid = user.uid;
  console.log(`✅ Usuario creado en Auth: ${email}`);
} catch (e) {
  if (e.code === 'auth/email-already-exists') {
    const user = await auth.getUserByEmail(email);
    uid = user.uid;
    console.log(`ℹ️ Usuario ya existía: ${email}`);
  } else {
    throw e;
  }
}

// Crear/actualizar perfil en Firestore con estado pendiente
await db.collection('users').doc(uid).set({
  uid,
  fullName,
  email,
  role: 'student',
  accountStatus: 'pending',
  category: 'new',
  createdAt: Timestamp.now(),
  approvedAt: null,
  approvedBy: null,
  updatedAt: Timestamp.now(),
}, { merge: true });

console.log(`✅ Perfil creado en Firestore: users/${uid} (estado: pending)`);
console.log('');
console.log('Credenciales de prueba:');
console.log(`  Correo: ${email}`);
console.log(`  Contraseña: ${password}`);
