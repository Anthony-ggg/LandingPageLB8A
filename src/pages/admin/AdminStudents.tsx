import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { adminService, profileService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  STATUS_LABELS,
  CATEGORY_LABELS,
  STATUS_COLORS,
} from '@/types/auth';
import type { StudentCategory } from '@/types/auth';

export function AdminStudents() {
  const { user, profile } = useAuth();
  const { t } = useTranslation();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    try {
      const data = await profileService.getAllProfiles();
      setStudents(data.filter((p) => p.role === 'student'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCategoryChange(uid: string, category: StudentCategory) {
    setEditingCategory(uid);
    try {
      await adminService.updateCategory(uid, category, user?.uid || '', profile?.fullName || '');
      setStudents((prev) =>
        prev.map((s) => (s.uid === uid ? { ...s, category } : s))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setEditingCategory(null);
    }
  }

  async function handleSuspend(uid: string, name: string) {
    if (!window.confirm(`¿Suspender a ${name}?`)) return;
    try {
      await adminService.suspendStudent(uid, user?.uid || '', profile?.fullName || '');
      setStudents((prev) =>
        prev.map((s) => (s.uid === uid ? { ...s, accountStatus: 'suspended' } : s))
      );
    } catch (err) {
      console.error(err);
    }
  }

  async function handleReactivate(uid: string, name: string) {
    if (!window.confirm(`¿Reactivar a ${name}?`)) return;
    try {
      await adminService.reactivateStudent(uid, user?.uid || '', profile?.fullName || '');
      setStudents((prev) =>
        prev.map((s) => (s.uid === uid ? { ...s, accountStatus: 'approved' } : s))
      );
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) return <div className="p-6">{t('common.loading')}</div>;

  const studentRows = students.length === 0 ? (
    <tr>
      <td colSpan={6} className="px-6 py-12 text-center text-[#6b5f58]">
        No hay estudiantes registrados.
      </td>
    </tr>
  ) : students.map((s) => (
    <tr key={s.uid} className="border-b border-[#EAD9E8]/50 hover:bg-[#FDF2F0]/50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAD9E8]/30 text-[#B77DAE] font-bold text-xs">
            {s.fullName.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-[#29232B]">{s.fullName}</p>
            <p className="text-xs text-[#6b5f58]">{s.email}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-[#6b5f58]">{s.email}</td>
      <td className="px-6 py-4">
        <select value={s.category as StudentCategory} onChange={(e) => handleCategoryChange(s.uid, e.target.value as StudentCategory)} disabled={editingCategory === s.uid} className="text-xs rounded-md border border-[#EAD9E8] px-2 py-1 bg-[#FFF9FC] text-[#6b5f58] focus:ring-[#B77DAE] focus:border-[#B77DAE]">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[s.accountStatus as keyof typeof STATUS_COLORS]}/20 text-${STATUS_COLORS[s.accountStatus as keyof typeof STATUS_COLORS]}`}>
          <span className="w-2 h-2 rounded-full bg-current" />
          {STATUS_LABELS[s.accountStatus as keyof typeof STATUS_LABELS]}
        </span>
      </td>
      <td className="px-6 py-4 text-sm text-[#6b5f58]">{t('common.date')}</td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          {s.accountStatus === 'suspended' ? (
            <Button type="button" variant="outline" size="sm" onClick={() => handleReactivate(s.uid, s.fullName)}>
              {t('admin.reactivate')}
            </Button>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => handleSuspend(s.uid, s.fullName)}>
              {t('admin.suspend')}
            </Button>
          )}
        </div>
      </td>
    </tr>
  ))

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            {t('admin.students')}
          </h1>
          <p className="text-[#6b5f58]">
            Gestiona a todos los estudiantes registrados.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#EAD9E8] bg-white shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#EAD9E8] bg-[#FDF2F0]/50">
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('common.name')}
              </th>
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('common.email')}
              </th>
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('admin.category')}
              </th>
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('admin.status')}
              </th>
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('admin.createdAt')}
              </th>
              <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                {t('admin.action')}
              </th>
            </tr>
          </thead>
          <tbody>{studentRows}</tbody>
        </table>
      </div>
    </div>
  );
}
