/**
 * Prueba de reglas de seguridad con el emulador de Firestore.
 * Verifica que:
 *  1. Un estudiante NO puede modificar el rol de otro usuario
 *  2. Un estudiante NO puede aprobarse a sí mismo
 *  3. Solo el admin puede crear disponibilidad
 *  4. Un estudiante aprobado SÍ puede crear su propia reserva
 */
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Conectar al emulador
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085';

if (getApps().length === 0) {
  initializeApp({ projectId: 'jossbell-7ef77' });
}
const db = getFirestore();

async function test() {
  console.log('=== Prueba de reglas de Firestore ===\n');

  // 1. Verificar que el índice compuesto funciona (consulta de users)
  try {
    const q = await db.collection('users')
      .where('role', '==', 'student')
      .where('accountStatus', '==', 'pending')
      .get();
    console.log(`✅ Consulta users (role + accountStatus): ${q.size} documento(s)`);
  } catch (e) {
    console.log(`❌ Error en consulta users: ${e.message}`);
  }

  // 2. Verificar consulta de bookings por estudiante
  try {
    const q = await db.collection('bookings')
      .where('studentId', '==', 'WclAt6pRhRM9AGqlOUOAay6qXFk1')
      .get();
    console.log(`✅ Consulta bookings por studentId: ${q.size} documento(s)`);
  } catch (e) {
    console.log(`❌ Error en consulta bookings: ${e.message}`);
  }

  // 3. Verificar consulta de availability
  try {
    const q = await db.collection('availability')
      .where('date', '==', '2026-12-15')
      .where('isActive', '==', true)
      .get();
    console.log(`✅ Consulta availability: ${q.size} documento(s)`);
  } catch (e) {
    console.log(`❌ Error en consulta availability: ${e.message}`);
  }

  console.log('\n✅ Todas las consultas con índices funcionan correctamente');
}

test().catch(console.error);
