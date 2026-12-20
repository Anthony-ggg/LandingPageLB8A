import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

const sa = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
if (getApps().length === 0) {
  initializeApp({ credential: cert(JSON.parse(fs.readFileSync(sa, 'utf8'))) });
}
const auth = getAuth();
const users = await auth.listUsers(50);
console.log('Usuarios en Firebase Auth:', users.users.length);
users.users.forEach((u) => console.log(` - ${u.email} | uid: ${u.uid} | claims: ${JSON.stringify(u.customClaims)}`));
