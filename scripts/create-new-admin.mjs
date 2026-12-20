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

const email = process.argv[2] || process.env.ADMIN_EMAIL;

if (!email) {
  console.error('❌ Proporciona un correo: node scripts/create-new-admin.mjs <email> <password>');
  console.error('   O define ADMIN_EMAIL y ADMIN_PASSWORD en tu entorno.');
  process.exit(1);
}
const password = process.argv[3] || process.env.ADMIN_PASSWORD;
const fullName = 'Jossbell Admin';

if (!password) {
  console.error('❌ Proporciona una contraseña: node scripts/create-new-admin.mjs <email> <password>');
  console.error('   O define ADMIN_PASSWORD en tu entorno.');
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
  console.log(`✅ Usuario creado: ${email}`);
} catch (e) {
  if (e.code === 'auth/email-already-exists') {
    const user = await auth.getUserByEmail(email);
    uid = user.uid;
    console.log(`ℹ️ Usuario ya existía: ${email}`);
  } else {
    throw e;
  }
}

// Asignar custom claim admin
await auth.setCustomUserClaims(uid, { admin: true });

// Crear perfil en Firestore
await db.collection('users').doc(uid).set({
  uid,
  fullName,
  email,
  role: 'admin',
  accountStatus: 'approved',
  category: 'new',
  createdAt: Timestamp.now(),
  approvedAt: Timestamp.now(),
  approvedBy: uid,
  updatedAt: Timestamp.now(),
}, { merge: true });

// Verificación
const user = await auth.getUser(uid);
const doc = await db.collection('users').doc(uid).get();
console.log('');
console.log('=== VERIFICACIÓN ===');
console.log('Email:', user.email);
console.log('UID:', uid);
console.log('Custom claims:', JSON.stringify(user.customClaims));
console.log('Firestore role:', doc.data()?.role);
console.log('Firestore status:', doc.data()?.accountStatus);
console.log('');
console.log('Credenciales:');
console.log(`  Correo: ${email}`);
console.log(`  Contraseña: ${password}`);
