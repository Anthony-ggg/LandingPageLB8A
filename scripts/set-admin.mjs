/**
 * @file scripts/set-admin.mjs
 * @description Script para asignar el rol de administrador (custom claim) a un usuario
 * de Firebase Authentication.
 *
 * ⚠️ IMPORTANTE: Este archivo usa tu serviceAccount.json. NUNCA lo subas a Git.
 * Ya está incluido en .gitignore (patrón serviceAccount*.json).
 *
 * Requisitos previos:
 *   1. Tener un proyecto de Firebase creado.
 *   2. Tener Authentication habilitado con el proveedor "Correo electrónico/contraseña".
 *   3. Tener Firestore creado (modo producción).
 *   4. Tener el archivo serviceAccount.json descargado de
 *      Firebase Console → Configuración del proyecto → Cuentas de servicio
 *         → Generar nueva clave privada.
 *   5. Tener el archivo .env con las variables VITE_FIREBASE_*.
 *
 * Uso:
 *   node scripts/set-admin.mjs tu-correo@ejemplo.com
 *
 * Reemplaza "tu-correo@ejemplo.com" por el correo de Jossbell.
 */

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

const SERVICE_ACCOUNT_PATH = path.resolve(
  process.env.SERVICE_ACCOUNT_PATH ||
  path.join(process.cwd(), 'secrets', 'serviceAccount.json')
);

const ADMIN_EMAIL = process.argv[2];

if (!ADMIN_EMAIL) {
  console.error('❌ Debes proporcionar el correo electrónico del administrador.');
  console.error('👉 Uso: node scripts/set-admin.mjs tu-correo@ejemplo.com');
  process.exit(1);
}

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error(`❌ No se encontró el service account en: ${SERVICE_ACCOUNT_PATH}`);
  console.error('👉 Descárgalo de Firebase Console → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada.');
  process.exit(1);
}

async function main() {
  try {
    // Inicializar Firebase Admin SDK
    if (getApps().length === 0) {
      const serviceAccount = JSON.parse(fs.readFileSync(SERVICE_ACCOUNT_PATH, 'utf8'));
      initializeApp({
        credential: cert(serviceAccount),
      });
    }

    const auth = getAuth();
    const { getFirestore, Timestamp } = await import('firebase-admin/firestore');
    const db = getFirestore();

    // Buscar el usuario por email
    console.log(`🔍 Buscando usuario: ${ADMIN_EMAIL}...`);
    const userRecord = await auth.getUserByEmail(ADMIN_EMAIL);

    // Asignar el custom claim admin: true
    await auth.setCustomUserClaims(userRecord.uid, { admin: true });

    // Crear/actualizar el documento en Firestore con rol admin
    const userRef = db.collection('users').doc(userRecord.uid);
    const existing = await userRef.get();
    const data = existing.data() || {};
    await userRef.set({
      uid: userRecord.uid,
      fullName: data.fullName || userRecord.displayName || 'Jossbell',
      email: userRecord.email,
      role: 'admin',
      accountStatus: 'approved',
      category: data.category || 'new',
      createdAt: data.createdAt || Timestamp.now(),
      approvedAt: data.approvedAt || Timestamp.now(),
      approvedBy: data.approvedBy || userRecord.uid,
      updatedAt: Timestamp.now(),
    }, { merge: true });

    console.log('✅ ¡Éxito!');
    console.log(`   Usuario: ${userRecord.email}`);
    console.log(`   UID: ${userRecord.uid}`);
    console.log(`   Rol asignado: admin (custom claim)`);
    console.log('');
    console.log('📝 Nota: El usuario debe cerrar sesión y volver a iniciar para que el cambio surta efecto.');
    console.log('📝 Luego podrá acceder al panel administrativo en /admin.');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();
