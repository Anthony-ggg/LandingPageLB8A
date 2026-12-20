export type UserRole = 'student' | 'admin';

export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type StudentCategory = 'new' | 'regular' | 'premium' | 'group' | 'inactive';

export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  category: StudentCategory;
  createdAt: any; // Firestore Timestamp
  approvedAt: any | null;
  approvedBy: string | null;
  updatedAt: any; // Firestore Timestamp
};

import type { User } from 'firebase/auth';

export type RegisterFormData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

export type LoginFormData = {
  email: string;
  password: string;
};

export type AuthState = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
};

export type AuthActions = {
  login: (data: LoginFormData) => Promise<void>;
  register: (data: RegisterFormData) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled';

export type Booking = {
  id: string;
  studentId: string;
  studentName: string;
  studentPlanId: string | null;
  startTime: any; // Firestore Timestamp
  endTime: any;
  timezone: string;
  status: BookingStatus;
  duration: number; // minutes
  createdAt: any;
  updatedAt: any;
  cancelledAt: any | null;
  cancellationReason: string | null;
};

export type Availability = {
  id: string;
  startTime: any;
  endTime: any;
  date: string; // YYYY-MM-DD
  recurrence: 'none' | 'weekly' | 'biweekly' | 'monthly';
  duration: number;
  isActive: boolean;
  createdAt: any;
  updatedAt: any;
};

export type CalendarBlock = {
  id: string;
  date: string;
  startTime: any;
  endTime: any;
  reason: string;
  createdBy: string;
  createdAt: any;
};

export type StudentPlan = {
  id: string;
  studentId: string;
  planName: string;
  planDescription: string;
  totalSessions: number;
  sessionsUsed: number;
  sessionsAvailable: number;
  startDate: any;
  endDate: any;
  isActive: boolean;
  createdAt: any;
  updatedAt: any;
};

export type AdminLog = {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetUserId: string;
  targetUserName: string;
  details: string;
  createdAt: any;
};

export type TimezoneOption = {
  label: string;
  value: string;
  country: string;
  city: string;
};

export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  { label: 'Ecuador — Quito', value: 'America/Guayaquil', country: 'Ecuador', city: 'Quito' },
  { label: 'España — Madrid', value: 'Europe/Madrid', country: 'España', city: 'Madrid' },
  { label: 'Colombia — Bogotá', value: 'America/Bogota', country: 'Colombia', city: 'Bogotá' },
  { label: 'México — Ciudad de México', value: 'America/Mexico_City', country: 'México', city: 'Ciudad de México' },
  { label: 'Argentina — Buenos Aires', value: 'America/Argentina/Buenos_Aires', country: 'Argentina', city: 'Buenos Aires' },
  { label: 'Nueva York — Estados Unidos', value: 'America/New_York', country: 'Estados Unidos', city: 'Nueva York' },
];

export const DEFAULT_TIMEZONE = 'America/Guayaquil';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Estudiante',
  admin: 'Administrador',
};

export const STATUS_LABELS: Record<AccountStatus, string> = {
  pending: 'Pendiente de aprobación',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  suspended: 'Suspendido',
};

export const CATEGORY_LABELS: Record<StudentCategory, string> = {
  new: 'Nuevo',
  regular: 'Regular',
  premium: 'Premium',
  group: 'Grupo',
  inactive: 'Inactivo',
};

export const STATUS_COLORS: Record<AccountStatus, string> = {
  pending: '#D8B6D2',
  approved: '#865477',
  rejected: '#865477',
  suspended: '#865477',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  no_show: 'Inasistencia',
  rescheduled: 'Reprogramada',
};

export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PENDING: '/pending',
  REJECTED: '/rejected',
  SUSPENDED: '/suspended',
  STUDENT_PROFILE: '/mi-perfil',
  STUDENT_BOOK: '/mi-perfil/reservar',
  STUDENT_PLANS: '/mi-perfil/planes',
  STUDENT_SESSIONS: '/mi-perfil/sesiones',
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_REQUESTS: '/admin/solicitudes',
  ADMIN_STUDENTS: '/admin/estudiantes',
};
