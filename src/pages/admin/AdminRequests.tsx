import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { adminService, profileService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function AdminRequests() {
  const { user, profile } = useAuth();
  const { t } = useTranslation();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      const pending = await profileService.getPendingStudents();
      setRequests(pending);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(uid: string) {
    setConfirming(uid);
    try {
      await adminService.approveStudent(uid, user?.uid || '', profile?.fullName || '');
      setRequests((prev) => prev.filter((r) => r.uid !== uid));
    } catch (err) {
      console.error(err);
    } finally {
      setConfirming(null);
    }
  }

  async function handleReject(uid: string) {
    const reason = prompt(t('admin.reasonPlaceholder') || 'Ingresa una razón...');
    if (reason === null) return;
    setConfirming(uid);
    try {
      await adminService.rejectStudent(uid, user?.uid || '', profile?.fullName || '', reason);
      setRequests((prev) => prev.filter((r) => r.uid !== uid));
    } catch (err) {
      console.error(err);
    } finally {
      setConfirming(null);
    }
  }

  if (loading) return <div className="p-6">{t('common.loading')}</div>;

  return (
    <div className="p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#29232B]">
            {t('admin.requests')}
          </h1>
          <p className="text-[#6b5f58]">
            Revisa y gestiona las solicitudes de nuevos estudiantes.
          </p>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-xl border border-[#EAD9E8] bg-white p-12 shadow-sm text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E8D9]/50 text-[#B77DAE] mx-auto mb-4">
            <Mail size={32} />
          </div>
          <h3 className="text-xl font-bold text-[#29232B] mb-2">
            No hay solicitudes pendientes
          </h3>
          <p className="text-[#6b5f58]">
            Todos los estudiantes han sido revisados.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#EAD9E8] bg-white shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#EAD9E8]">
                <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                  {t('common.name')}
                </th>
                <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                  {t('common.email')}
                </th>
                <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                  {t('admin.createdAt')}
                </th>
                <th className="px-6 py-4 text-sm font-bold text-[#29232B]">
                  {t('admin.action')}
                </th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.uid} className="border-b border-[#EAD9E8]/50 hover:bg-[#FDF2F0]/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAD9E8]/30 text-[#B77DAE] font-bold text-xs">
                        {r.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-[#29232B]">{r.fullName}</p>
                        <p className="text-xs text-[#6b5f58]">{r.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#6b5f58]">{r.email}</td>
                  <td className="px-6 py-4 text-sm text-[#6b5f58]">{t('common.date')}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button type="button" variant="brand" size="sm" onClick={() => handleApprove(r.uid)} disabled={confirming === r.uid}>
                        {confirming === r.uid ? t('common.loading') : t('admin.approve')}
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleReject(r.uid)} disabled={confirming === r.uid}>
                        {confirming === r.uid ? t('common.loading') : t('admin.reject')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
