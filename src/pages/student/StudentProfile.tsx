import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { NavLink } from 'react-router-dom';
import { bookingService, planService } from '@/services/calendarService';
import { CATEGORY_LABELS, STATUS_LABELS } from '@/types/auth';
import { Button } from '@/components/ui/Button';
import { User, Clock, FileText, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StudentBooking } from './StudentBooking';

export function StudentProfile() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: t('student.profile'), icon: User },
    { id: 'plans', label: t('student.plans'), icon: FileText },
    { id: 'sessions', label: t('student.sessions'), icon: Clock },
    { id: 'book', label: t('student.book'), icon: CalendarIcon },
  ];

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            {t('student.title')}
          </h1>
          <p className="text-[#6b5f58]">{t('student.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="brand"
            onClick={() => setActiveTab('book')}
          >
            <CalendarIcon size={18} className="mr-2" />
            {t('student.book')}
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:flex lg:w-72 flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#FDF2F0] text-[#B77DAE] font-semibold border border-[#EAD9E8]'
                  : 'text-[#6b5f58] hover:bg-[#FDF2F0] hover:text-[#B77DAE]'
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="flex-grow">
          {activeTab === 'profile' && <StudentProfileContent profile={profile} />}
          {activeTab === 'plans' && <StudentPlansContent />}
          {activeTab === 'sessions' && <StudentSessionsContent />}
          {activeTab === 'book' && <StudentBookContent profile={profile} />}
        </div>
      </div>
    </div>
  );
}

import { Mail } from 'lucide-react';

function StudentProfileContent({ profile }: any) {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-[#EAD9E8] bg-white p-8 shadow-sm">
      <h2 className="text-xl font-bold text-[#29232B] mb-6">
        {t('student.profile')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#6b5f58]">
            {t('common.name')}
          </p>
          <p className="text-sm text-[#29232B] font-medium">
            {profile?.fullName || '—'}
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#6b5f58]">
            {t('common.email')}
          </p>
          <p className="text-sm text-[#29232B] font-medium">
            {profile?.email || '—'}
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#6b5f58]">
            {t('student.category')}
          </p>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3E8D9] text-[#B77DAE] text-xs font-semibold">
            {profile?.category ? (CATEGORY_LABELS[profile.category as keyof typeof CATEGORY_LABELS] || profile.category) : '—'}
          </span>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#6b5f58]">
            {t('student.accountStatus')}
          </p>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3E8D9] text-[#B77DAE] text-xs font-semibold">
            {profile?.accountStatus ? (STATUS_LABELS[profile.accountStatus as keyof typeof STATUS_LABELS] || profile.accountStatus) : '—'}
          </span>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#6b5f58]">
            {t('student.studentSince')}
          </p>
          <p className="text-sm text-[#29232B] font-medium">
            {profile?.createdAt?.toDate?.() ? new Date(profile.createdAt.toDate()).toLocaleDateString('es-ES') : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

function StudentPlansContent() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const data = await planService.getByStudent(user.uid);
        setPlans(data);
      } catch (e) {
        console.error('Error cargando planes:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="rounded-xl border border-[#EAD9E8] bg-white p-8 shadow-sm">
      <h2 className="text-xl font-bold text-[#29232B] mb-6">
        {t('student.plans')}
      </h2>
      {loading ? (
        <p className="text-center py-10 text-[#6b5f58]">Cargando...</p>
      ) : plans.length === 0 ? (
        <div className="text-center py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3E8D9]/50 text-[#B77DAE] mx-auto mb-4">
            <FileText size={24} />
          </div>
          <h3 className="text-lg font-bold text-[#29232B] mb-2">
            No tienes planes asignados
          </h3>
          <p className="text-[#6b5f58] text-sm max-w-xs mx-auto">
            {t('student.contactAdmin')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-xl border border-[#EAD9E8] bg-[#FDF2F0] p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-[#29232B]">{plan.planName}</h3>
                  <p className="text-sm text-[#6b5f58] mt-1">{plan.planDescription}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${plan.isActive ? 'bg-[#B77DAE] text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {plan.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 rounded-lg bg-white">
                  <p className="text-2xl font-bold text-[#865477]">{plan.totalSessions}</p>
                  <p className="text-xs text-[#6b5f58]">Sesiones totales</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-white">
                  <p className="text-2xl font-bold text-[#865477]">{plan.sessionsUsed || 0}</p>
                  <p className="text-xs text-[#6b5f58]">Utilizadas</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-white">
                  <p className="text-2xl font-bold text-[#865477]">{plan.sessionsAvailable}</p>
                  <p className="text-xs text-[#6b5f58]">Disponibles</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StudentSessionsContent() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const data = await bookingService.listByStudent(user.uid);
        setBookings(data);
      } catch (e) {
        console.error('Error cargando sesiones:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="rounded-xl border border-[#EAD9E8] bg-white p-8 shadow-sm">
      <h2 className="text-xl font-bold text-[#29232B] mb-6">
        {t('student.sessions')}
      </h2>
      {loading ? (
        <p className="text-center py-10 text-[#6b5f58]">Cargando...</p>
      ) : bookings.length === 0 ? (
        <div className="text-center py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3E8D9]/50 text-[#B77DAE] mx-auto mb-4">
            <Clock size={24} />
          </div>
          <h3 className="text-lg font-bold text-[#29232B] mb-2">
            Sin sesiones programadas
          </h3>
          <p className="text-[#6b5f58] text-sm">
            Cuando reserves una clase, aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const d = b.startTime?.toDate?.() ? new Date(b.startTime.toDate()) : null;
            return (
              <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-[#FDF2F0] border border-[#EAD9E8]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAD9E8]/40 text-[#865477]">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-[#29232B]">
                      {d ? d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Sin fecha'}
                    </p>
                    <p className="text-xs text-[#6b5f58]">
                      {d?.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      {' · '}Plan: {b.planName || 'Sin plan asignado'}
                    </p>
                    {b.note && (
                      <p className="text-xs text-[#865477] mt-1 italic">Tu nota: "{b.note}"</p>
                    )}
                    {b.status === 'cancelled' && b.cancellationReason && (
                      <p className="text-xs text-red-600 mt-1">Motivo de cancelación: "{b.cancellationReason}"</p>
                    )}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  b.status === 'confirmed' ? 'bg-[#B77DAE] text-white'
                  : b.status === 'completed' ? 'bg-[#5C8A70] text-white'
                  : 'bg-slate-200 text-slate-700'
                }`}>
                  {b.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StudentBookContent({ profile }: any) {
  return <StudentBooking profile={profile} />;
}
