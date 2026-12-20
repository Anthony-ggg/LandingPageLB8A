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

const user = await auth.getUserByEmail('estudiante.prueba@jossbell.test');

// Buscar si ya tiene plan
const existing = await db.collection('studentPlans').where('studentId', '==', user.uid).get();
if (!existing.empty) {
  console.log('ℹ️ El estudiante ya tiene un plan asignado');
} else {
  const id = 'plan-' + user.uid;
  await db.collection('studentPlans').doc(id).set({
    id,
    studentId: user.uid,
    planName: 'Plan de español · 10 sesiones',
    planDescription: 'Tutorías personalizadas de español para estudiantes internacionales.',
    totalSessions: 10,
    sessionsUsed: 0,
    sessionsAvailable: 10,
    isActive: true,
    startDate: Timestamp.now(),
    endDate: null,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  console.log('✅ Plan asignado al estudiante de prueba');
}
