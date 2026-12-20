import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';

const saPath = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
const sa = JSON.parse(fs.readFileSync(saPath, 'utf8'));
const projectId = sa.project_id;
const rules = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');

const g = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const { token } = await (await g.getClient()).getAccessToken();
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

// 1. Crear ruleset
const createRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${projectId}/rulesets`, {
  method: 'POST', headers,
  body: JSON.stringify({ source: { files: [{ name: 'firestore.rules', content: rules }] } }),
});
console.log('CREATE:', createRes.status);
if (!createRes.ok) { console.error((await createRes.text()).slice(0,500)); process.exit(1); }
const ruleset = await createRes.json();
console.log('Ruleset:', ruleset.name);

// 2. Publicar release (PATCH para crear/actualizar)
const releaseRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${projectId}/releases/firestore`, {
  method: 'PATCH', headers,
  body: JSON.stringify({ rulesetName: ruleset.name }),
});
console.log('RELEASE:', releaseRes.status);
if (!releaseRes.ok) { console.error((await releaseRes.text()).slice(0,500)); process.exit(1); }
console.log('✅ Reglas publicadas correctamente');
