/**
 * Crea los índices compuestos de Firestore usando la REST API con el service account.
 * No requiere firebase login.
 */
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';

const saPath = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
const sa = JSON.parse(fs.readFileSync(saPath, 'utf8'));
const projectId = sa.project_id;

if (getApps().length === 0) {
  initializeApp({ credential: cert(sa) });
}

const googleAuth = new GoogleAuth({
  credentials: sa,
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});
const client = await googleAuth.getClient();
const { token } = await client.getAccessToken();

const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/indexes`;

// Índices necesarios (los mismos de firestore.indexes.json)
const indexes = [
  { collectionGroup: 'users', queryScope: 'COLLECTION', fields: [
    { field: 'role', order: 'ASCENDING' },
    { field: 'accountStatus', order: 'ASCENDING' },
    { field: 'createdAt', order: 'DESCENDING' },
  ]},
  { collectionGroup: 'bookings', queryScope: 'COLLECTION', fields: [
    { field: 'studentId', order: 'ASCENDING' },
    { field: 'startTime', order: 'DESCENDING' },
  ]},
  { collectionGroup: 'availability', queryScope: 'COLLECTION', fields: [
    { field: 'isActive', order: 'ASCENDING' },
    { field: 'date', order: 'ASCENDING' },
    { field: 'startTime', order: 'ASCENDING' },
  ]},
];

for (const index of indexes) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(index),
  });
  if (response.ok) {
    console.log(`✅ Índice creado: ${index.collectionGroup}`);
  } else {
    const text = await response.text();
    if (response.status === 409) {
      console.log(`ℹ️ Índice ya existe: ${index.collectionGroup}`);
    } else {
      console.error(`❌ Error en ${index.collectionGroup}:`, text.slice(0, 200));
    }
  }
}
