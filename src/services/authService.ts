import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  runTransaction,
  collection,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '@/firebase/config';
import type {
  UserProfile,
  AccountStatus,
  StudentCategory,
  AdminLog,
} from '@/types/auth';
import { TIMEZONE_OPTIONS, DEFAULT_TIMEZONE } from '@/types/auth';

export const profileService = {
  async getProfile(uid: string): Promise<UserProfile | null> {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return docSnap.data() as UserProfile;
  },

  async updateProfile(
    uid: string,
    data: Partial<Pick<UserProfile, 'fullName' | 'category'>>
  ): Promise<void> {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },

  async getAllProfiles(): Promise<UserProfile[]> {
    // Sin orderBy para evitar índice compuesto; ordenamos en memoria
    const snapshot = await getDocs(collection(db, 'users'));
    const items = snapshot.docs.map((doc) => doc.data() as UserProfile);
    items.sort((a, b) => {
      const t = (x: any) => x.createdAt?.toMillis?.() || 0;
      return t(b) - t(a);
    });
    return items;
  },

  async getPendingStudents(): Promise<UserProfile[]> {
    // Solo un campo (sin índice compuesto), filtramos en memoria
    const q = query(collection(db, 'users'), where('accountStatus', '==', 'pending'));
    const snapshot = await getDocs(q);
    const items = snapshot.docs
      .map((doc) => doc.data() as UserProfile)
      .filter((p) => p.role === 'student');
    items.sort((a, b) => {
      const t = (x: any) => x.createdAt?.toMillis?.() || 0;
      return t(a) - t(b);
    });
    return items;
  },
};

export const adminService = {
  async approveStudent(
    uid: string,
    adminId: string,
    adminName: string
  ): Promise<void> {
    const userRef = doc(db, 'users', uid);
    const logsRef = collection(db, 'adminLogs');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error('Usuario no encontrado');

      transaction.update(userRef, {
        accountStatus: 'approved',
        approvedAt: serverTimestamp(),
        approvedBy: adminId,
        updatedAt: serverTimestamp(),
      });

      const newLogRef = doc(logsRef);
      transaction.set(newLogRef, {
        id: newLogRef.id,
        adminId,
        adminName,
        action: 'approve',
        targetUserId: uid,
        targetUserName: userDoc.data()?.fullName || '',
        details: 'Cuenta de estudiante aprobada',
        createdAt: serverTimestamp(),
      });
    });
  },

  async rejectStudent(
    uid: string,
    adminId: string,
    adminName: string,
    reason?: string
  ): Promise<void> {
    const userRef = doc(db, 'users', uid);
    const logsRef = collection(db, 'adminLogs');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error('Usuario no encontrado');

      transaction.update(userRef, {
        accountStatus: 'rejected',
        approvedAt: serverTimestamp(),
        approvedBy: adminId,
        updatedAt: serverTimestamp(),
      });

      const newLogRef = doc(logsRef);
      transaction.set(newLogRef, {
        id: newLogRef.id,
        adminId,
        adminName,
        action: 'reject',
        targetUserId: uid,
        targetUserName: userDoc.data()?.fullName || '',
        details: reason || 'Solicitud rechazada',
        createdAt: serverTimestamp(),
      });
    });
  },

  async suspendStudent(
    uid: string,
    adminId: string,
    adminName: string
  ): Promise<void> {
    const userRef = doc(db, 'users', uid);
    const logsRef = collection(db, 'adminLogs');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error('Usuario no encontrado');

      transaction.update(userRef, {
        accountStatus: 'suspended',
        updatedAt: serverTimestamp(),
      });

      const newLogRef = doc(logsRef);
      transaction.set(newLogRef, {
        id: newLogRef.id,
        adminId,
        adminName,
        action: 'suspend',
        targetUserId: uid,
        targetUserName: userDoc.data()?.fullName || '',
        details: 'Cuenta suspendida',
        createdAt: serverTimestamp(),
      });
    });
  },

  async reactivateStudent(
    uid: string,
    adminId: string,
    adminName: string
  ): Promise<void> {
    const userRef = doc(db, 'users', uid);
    const logsRef = collection(db, 'adminLogs');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error('Usuario no encontrado');

      transaction.update(userRef, {
        accountStatus: 'approved',
        updatedAt: serverTimestamp(),
      });

      const newLogRef = doc(logsRef);
      transaction.set(newLogRef, {
        id: newLogRef.id,
        adminId,
        adminName,
        action: 'reactivate',
        targetUserId: uid,
        targetUserName: userDoc.data()?.fullName || '',
        details: 'Cuenta reactivada',
        createdAt: serverTimestamp(),
      });
    });
  },

  async updateCategory(
    uid: string,
    category: StudentCategory,
    adminId: string,
    adminName: string
  ): Promise<void> {
    const userRef = doc(db, 'users', uid);
    const logsRef = collection(db, 'adminLogs');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error('Usuario no encontrado');

      transaction.update(userRef, {
        category,
        updatedAt: serverTimestamp(),
      });

      const newLogRef = doc(logsRef);
      transaction.set(newLogRef, {
        id: newLogRef.id,
        adminId,
        adminName,
        action: 'category_change',
        targetUserId: uid,
        targetUserName: userDoc.data()?.fullName || '',
        details: `Categoría cambiada a: ${category}`,
        createdAt: serverTimestamp(),
      });
    });
  },
};

export const bookingService = {
  async createBooking(
    studentId: string,
    studentName: string,
    startTime: any,
    endTime: any,
    timezone: string,
    duration: number,
    planId: string | null
  ): Promise<string> {
    const bookingsRef = collection(db, 'bookings');
    const batch = writeBatch(db);
    const newDocRef = doc(bookingsRef);

    batch.set(newDocRef, {
      id: newDocRef.id,
      studentId,
      studentName,
      studentPlanId: planId,
      startTime,
      endTime,
      timezone,
      status: 'confirmed',
      duration,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      cancelledAt: null,
      cancellationReason: null,
    });

    await batch.commit();
    return newDocRef.id;
  },

  async getBookingsByStudent(studentId: string) {
    const q = query(
      collection(db, 'bookings'),
      where('studentId', '==', studentId),
      orderBy('startTime', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  },

  async getAllBookings() {
    const q = query(collection(db, 'bookings'), orderBy('startTime', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  },

  async cancelBooking(bookingId: string, reason: string): Promise<void> {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      status: 'cancelled',
      cancelledAt: serverTimestamp(),
      cancellationReason: reason,
      updatedAt: serverTimestamp(),
    });
  },

  async getAvailability(date: string) {
    const q = query(
      collection(db, 'availability'),
      where('date', '==', date),
      where('isActive', '==', true),
      orderBy('startTime', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  },
};

export { auth, db };
