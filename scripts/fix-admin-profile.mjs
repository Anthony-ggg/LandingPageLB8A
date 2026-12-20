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

const email = process.argv[2] || 'anthony.gutierrez@unl.edu.ec';
const user = await auth.getUserByEmail(email);

const existing = await db.collection('users').doc(user.uid).get();
const data = existing.data() || {};

await db.collection('users').doc(user.uid).set({
  uid: user.uid,
  fullName: data.fullName || user.displayName || 'Jossbell',
  email: user.email,
  role: 'admin',
  accountStatus: 'approved',
  category: data.category || 'new',
  createdAt: data.createdAt || Timestamp.now(),
  approvedAt: data.approvedAt || Timestamp.now(),
  approvedBy: data.approvedBy || user.uid,
  updatedAt: Timestamp.now(),
}, { merge: true });

console.log(`✅ Documento de admin creado/actualizado: users/${user.uid}`);
console.log(`   role: admin | accountStatus: approved | email: ${user.email}`);
