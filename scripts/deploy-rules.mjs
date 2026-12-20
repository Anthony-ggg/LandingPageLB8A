/**
 * Aplica las reglas de seguridad de Firestore usando la REST API.
 * No requiere firebase login; usa el service account.
 */
import { initializeApp, getApps, cert, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

const saPath = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
const sa = JSON.parse(fs.readFileSync(saPath, 'utf8'));
const projectId = sa.project_id;

if (getApps().length === 0) {
  initializeApp({ credential: cert(sa) });
}

// Obtener token de acceso OAuth2
const { GoogleAuth } = await import('google-auth-library');
const googleAuth = new GoogleAuth({
  credentials: sa,
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});
const client = await googleAuth.getClient();
const { token } = await client.getAccessToken();

const rulesPath = path.join(process.cwd(), 'firestore.rules');
const rules = fs.readFileSync(rulesPath, 'utf8');

const url = `https://firebaserules.googleapis.com/v1/projects/${projectId}/rulesets`;

// Crear un ruleset con el contenido de firestore.rules
const createResponse = await fetch(url, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    source: {
      files: [{ name: 'firestore.rules', content: rules }],
    },
  }),
});

if (!createResponse.ok) {
  const text = await createResponse.text();
  console.error('❌ Error al crear ruleset:', createResponse.status, text);
  process.exit(1);
}

const ruleset = await createResponse.json();
const rulesetName = ruleset.name;

// Publicar el ruleset en la base de datos Firestore
const releaseUrl = `https://firebaserules.googleapis.com/v1/projects/${projectId}/releases`;
const releaseResponse = await fetch(releaseUrl, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: `projects/${projectId}/releases/firestore`,
    rulesetName,
  }),
});

if (releaseResponse.ok) {
  console.log('✅ Reglas de Firestore aplicadas correctamente');
} else {
  const text = await releaseResponse.text();
  console.error('❌ Error al publicar reglas:', releaseResponse.status, text);
  process.exit(1);
}
