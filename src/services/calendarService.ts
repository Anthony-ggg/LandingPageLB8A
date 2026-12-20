import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Availability, CalendarBlock } from '@/types/auth';

const AVAILABILITY_COLLECTION = collection(db, 'availability');
const BLOCKS_COLLECTION = collection(db, 'calendarBlocks');

export const availabilityService = {
  async create(data: {
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
    recurrence: 'none' | 'weekly' | 'biweekly' | 'monthly';
  }): Promise<string> {
    const id = doc(AVAILABILITY_COLLECTION).id;
    await setDoc(doc(AVAILABILITY_COLLECTION, id), {
      id,
      ...data,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  },

  async list(date?: string) {
    // Consulta de un solo campo (no requiere índice compuesto).
    // Si hay fecha, filtramos por date; si no, traemos todos los activos.
    let q = date
      ? query(AVAILABILITY_COLLECTION, where('date', '==', date))
      : query(AVAILABILITY_COLLECTION);
    const snap = await getDocs(q);
    const items = snap.docs
      .map((d) => d.data() as Availability)
      .filter((a) => a.isActive !== false);
    items.sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
    return items;
  },

  async update(id: string, data: Partial<Availability>) {
    await setDoc(doc(AVAILABILITY_COLLECTION, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  },

  async delete(id: string) {
    await deleteDoc(doc(AVAILABILITY_COLLECTION, id));
  },
};

export const blocksService = {
  async create(data: {
    date: string;
    startTime: string;
    endTime: string;
    reason: string;
    adminId: string;
    adminName: string;
  }): Promise<string> {
    const id = doc(BLOCKS_COLLECTION).id;
    await setDoc(doc(BLOCKS_COLLECTION, id), {
      id,
      ...data,
      createdAt: serverTimestamp(),
    });
    return id;
  },

  async list(date?: string) {
    // Consulta de un solo campo (sin índice compuesto)
    const q = date
      ? query(BLOCKS_COLLECTION, where('date', '==', date))
      : query(BLOCKS_COLLECTION);
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => d.data() as CalendarBlock);
    items.sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
    return items;
  },

  async delete(id: string) {
    await deleteDoc(doc(BLOCKS_COLLECTION, id));
  },
};

export const bookingService = {
  async create(data: {
    studentId: string;
    studentName: string;
    startTime: Timestamp;
    endTime: Timestamp;
    timezone: string;
    duration: number;
    planId: string | null;
    note?: string;
    planName?: string | null;
  }): Promise<string> {
    const bookingsRef = collection(db, 'bookings');
    const id = doc(bookingsRef).id;

    await runTransaction(db, async (tx) => {
      const newRef = doc(bookingsRef, id);
      tx.set(newRef, {
        id,
        ...data,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        cancelledAt: null,
        cancellationReason: null,
      });
    });
    return id;
  },

  async listByStudent(studentId: string) {
    // Solo un campo (sin índice compuesto), ordenamos en memoria
    const q = query(collection(db, 'bookings'), where('studentId', '==', studentId));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => d.data());
    items.sort((a: any, b: any) => {
      const t = (x: any) => x.startTime?.toMillis?.() || 0;
      return t(b) - t(a);
    });
    return items;
  },

  async listAll() {
    const snap = await getDocs(collection(db, 'bookings'));
    const items = snap.docs.map((d) => d.data());
    items.sort((a: any, b: any) => {
      const t = (x: any) => x.startTime?.toMillis?.() || 0;
      return t(b) - t(a);
    });
    return items;
  },

  async cancel(id: string, reason: string) {
    const ref = doc(db, 'bookings', id);
    await setDoc(
      ref,
      {
        status: 'cancelled',
        cancelledAt: serverTimestamp(),
        cancellationReason: reason,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },

  /**
   * Marca una reserva como completada y descuenta 1 sesión del plan del estudiante
   * de forma atómica para evitar descuentos duplicados.
   */
  async complete(bookingId: string): Promise<void> {
    const bookingRef = doc(db, 'bookings', bookingId);

    await runTransaction(db, async (tx) => {
      const bookingSnap = await tx.get(bookingRef);
      if (!bookingSnap.exists()) throw new Error('Reserva no encontrada');

      const booking = bookingSnap.data();
      if (booking.status === 'completed') {
        throw new Error('Esta clase ya fue marcada como completada');
      }
      if (booking.status !== 'confirmed') {
        throw new Error('Solo se pueden completar reservas confirmadas');
      }

      // Marcar la reserva como completada
      tx.update(bookingRef, {
        status: 'completed',
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Descontar 1 sesión del plan si existe
      if (booking.studentPlanId) {
        const planRef = doc(db, 'studentPlans', booking.studentPlanId);
        const planSnap = await tx.get(planRef);
        if (planSnap.exists()) {
          const plan = planSnap.data();
          const used = Math.min((plan.sessionsUsed || 0) + 1, plan.totalSessions);
          const available = Math.max((plan.sessionsAvailable || 0) - 1, 0);
          tx.update(planRef, {
            sessionsUsed: used,
            sessionsAvailable: available,
            updatedAt: serverTimestamp(),
          });
        }
      }
    });
  },
};

const PLANS_COLLECTION = collection(db, 'studentPlans');

export const planService = {
  async getByStudent(studentId: string) {
    const q = query(PLANS_COLLECTION, where('studentId', '==', studentId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  },

  async create(data: {
    studentId: string;
    planName: string;
    planDescription: string;
    totalSessions: number;
    sessionsUsed: number;
    sessionsAvailable: number;
  }) {
    const id = doc(PLANS_COLLECTION).id;
    await setDoc(doc(PLANS_COLLECTION, id), {
      id,
      ...data,
      isActive: true,
      startDate: serverTimestamp(),
      endDate: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  },
};
