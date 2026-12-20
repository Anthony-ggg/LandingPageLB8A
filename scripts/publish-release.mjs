import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
const sa = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'secrets', 'serviceAccount.json'), 'utf8'));
const pid = sa.project_id;
const rules = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');
const g = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const { token } = await (await g.getClient()).getAccessToken();
const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const cr = await fetch(`https://firebaserules.googleapis.com/v1/projects/${pid}/rulesets`, {
  method: 'POST', headers: H,
  body: JSON.stringify({ source: { files: [{ name: 'firestore.rules', content: rules }] } }),
});
const rs = await cr.json();
console.log('Ruleset:', rs.name);

// Intentar con POST /releases
const rel = await fetch(`https://firebaserules.googleapis.com/v1/projects/${pid}/releases`, {
  method: 'POST', headers: H,
  body: JSON.stringify({
    name: `projects/${pid}/releases/cloud.firestore`,
    rulesetName: rs.name,
  }),
});
console.log('POST RELEASE:', rel.status);
console.log((await rel.text()).slice(0,600));
