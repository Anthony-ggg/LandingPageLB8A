import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { adminService, profileService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { User, Clock, CheckCircle2, AlertCircle, GraduationCap, ShieldCheck, Heart, Globe, Calendar as CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  STATUS_LABELS,
  CATEGORY_LABELS,
  STATUS_COLORS,
} from '@/types/auth';

export function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    suspended: 0,
    new: 0,
    regular: 0,
    premium: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const profiles = await profileService.getAllProfiles();
      setStats({
        total: profiles.length,
        pending: profiles.filter((p) => p.accountStatus === 'pending').length,
        approved: profiles.filter((p) => p.accountStatus === 'approved').length,
        suspended: profiles.filter((p) => p.accountStatus === 'suspended').length,
        new: profiles.filter((p) => p.category === 'new').length,
        regular: profiles.filter((p) => p.category === 'regular').length,
        premium: profiles.filter((p) => p.category === 'premium').length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    { label: t('admin.totalStudents'), value: stats.total, icon: User, color: '#29232B' },
    { label: t('admin.pendingRequests'), value: stats.pending, icon: Clock, color: '#D8B6D2' },
    { label: t('admin.approvedStudents'), value: stats.approved, icon: CheckCircle2, color: '#865477' },
    { label: t('admin.suspendedStudents'), value: stats.suspended, icon: AlertCircle, color: '#865477' },
    { label: t('admin.newStudents'), value: stats.new, icon: GraduationCap, color: '#B77DAE' },
    { label: t('admin.regularStudents'), value: stats.regular, icon: ShieldCheck, color: '#B77DAE' },
    { label: t('admin.premiumStudents'), value: stats.premium, icon: Heart, color: '#B77DAE' },
  ];

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            {t('admin.dashboard')}
          </h1>
          <p className="text-[#6b5f58]">{t('admin.subtitle')}</p>
        </div>
        <Button
          type="button"
          variant="brand"
          asChild
        >
          <a href="/admin/solicitudes">
            {t('admin.requests')} <Mail size={18} className="ml-2" />
          </a>
        </Button>
        <Button
          type="button"
          variant="outline"
          asChild
        >
          <a href="/admin/calendario">
            Calendario <CalendarIcon size={18} className="ml-2" />
          </a>
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#EAD9E8] bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3E8D9]/50 text-[#B77DAE]">
                <stat.icon size={20} />
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-[#865477] uppercase">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-[#29232B]">
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#EAD9E8] bg-white shadow-sm p-6">
        <h2 className="text-xl font-bold text-[#29232B] mb-6">
          {t('admin.logs')}
        </h2>
        <div className="text-[#6b5f58] text-sm">
          {t('admin.noLogs')}
        </div>
      </div>
    </div>
  );
}

import { Mail } from 'lucide-react';
