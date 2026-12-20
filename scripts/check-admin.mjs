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

const email = process.argv[2] || 'anthony.gutierrez@unl.edu.ec';
const user = await auth.getUserByEmail(email);
console.log('=== Auth ===');
console.log('email:', user.email);
console.log('uid:', user.uid);
console.log('customClaims:', JSON.stringify(user.customClaims));

const doc = await db.collection('users').doc(user.uid).get();
console.log('=== Firestore users/' + user.uid + ' ===');
console.log('existe:', doc.exists);
console.log('datos:', JSON.stringify(doc.data(), null, 2));
