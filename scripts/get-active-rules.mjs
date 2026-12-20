import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
const sa = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'secrets', 'serviceAccount.json'), 'utf8'));
const g = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const { token } = await (await g.getClient()).getAccessToken();
const H = { Authorization: `Bearer ${token}` };
// Obtener release
const r = await fetch(`https://firebaserules.googleapis.com/v1/projects/${sa.project_id}/releases/cloud.firestore`, { headers: H });
const rel = await r.json();
console.log('Release:', rel.name);
console.log('Ruleset:', rel.rulesetName);
// Obtener contenido del ruleset
const rr = await fetch(`https://firebaserules.googleapis.com/v1/${rel.rulesetName}`, { headers: H });
const rs = await rr.json();
console.log('\n=== REGLAS ACTIVAS ===');
console.log(rs.source?.files?.[0]?.content?.slice(0, 1500));
