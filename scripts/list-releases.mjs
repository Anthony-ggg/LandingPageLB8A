import { GoogleAuth } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';
const sa = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'secrets', 'serviceAccount.json'), 'utf8'));
const g = new GoogleAuth({ credentials: sa, scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const { token } = await (await g.getClient()).getAccessToken();
const r = await fetch(`https://firebaserules.googleapis.com/v1/projects/${sa.project_id}/releases`, {
  headers: { Authorization: `Bearer ${token}` }
});
console.log('STATUS:', r.status);
console.log((await r.text()).slice(0, 1500));
