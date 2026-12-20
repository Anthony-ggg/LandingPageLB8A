import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import * as fs from 'fs';
import * as path from 'path';

const sa = path.join(process.cwd(), 'secrets', 'serviceAccount.json');
if (getApps().length === 0) {
  initializeApp({ credential: cert(JSON.parse(fs.readFileSync(sa, 'utf8'))) });
}
const db = getFirestore();

// Generar horarios de 9:00 a 18:00 (bloques de 1 hora) para los próximos 14 días
const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const today = new Date();
let count = 0;

for (let d = 0; d < 14; d++) {
  const date = new Date(today);
  date.setDate(date.getDate() + d);
  const dateStr = date.toISOString().split('T')[0];
  // Saltar domingos
  if (date.getDay() === 0) continue;

  for (const h of hours) {
    const [hh] = h.split(':');
    const end = String(Number(hh) + 1).padStart(2, '0') + ':00';
    const id = `auto-${dateStr}-${hh}`;
    await db.collection('availability').doc(id).set({
      id,
      date: dateStr,
      startTime: h,
      endTime: end,
      duration: 60,
      recurrence: 'none',
      isActive: true,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      createdBy: 'system',
    });
    count++;
  }
}

console.log(`✅ Creados ${count} horarios disponibles (9:00 - 18:00) para 14 días`);
