import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

const sa = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
if (getApps().length === 0) {
  initializeApp({ credential: cert(JSON.parse(fs.readFileSync(sa, 'utf8'))) });
}
const auth = getAuth();
const db = getFirestore();

const emailsToDelete = ['anthony.gutierrez@unl.edu.ec'];

for (const email of emailsToDelete) {
  try {
    const user = await auth.getUserByEmail(email);
    await auth.deleteUser(user.uid);
    try { await db.collection('users').doc(user.uid).delete(); } catch {}
    console.log(`✅ Eliminado: ${email}`);
  } catch (e) {
    if (e.code === 'auth/user-not-found') console.log(`ℹ️ No existía: ${email}`);
    else console.error(`❌ Error con ${email}:`, e.message);
  }
}

console.log('\n=== Usuarios restantes ===');
const users = await auth.listUsers(50);
users.users.forEach((u) => console.log(` - ${u.email}`));
