import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
const sa = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'secrets', 'serviceAccount.json'), 'utf8'));
const g = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const { token } = await (await g.getClient()).getAccessToken();
const r = await fetch(`https://firebaserules.googleapis.com/v1/projects/${sa.project_id}/releases/firestore`, {
  headers: { Authorization: `Bearer ${token}` }
});
const data = await r.json();
console.log('Release actual:', JSON.stringify(data, null, 2).slice(0, 1000));
if (data.rulesetName) {
  const rr = await fetch(`https://firebaserules.googleapis.com/v1/${data.rulesetName}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const ruleset = await rr.json();
  console.log('\n=== REGLAS PUBLICADAS ===');
  console.log(ruleset.source?.files?.[0]?.content?.slice(0, 800));
}
