import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StudentLayoutProps {
  children: React.ReactNode;
}

export function StudentLayout({ children }: StudentLayoutProps) {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFF9FC]">
      {/* Header sutil con logout */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#FFF9FC]/90 backdrop-blur border-b border-[#EAD9E8]">
        <button type="button" onClick={() => navigate('/')} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3E8D9] text-[#B77DAE]">
            <Sparkles size={16} />
          </div>
          <span className="font-serif font-bold text-[#29232B]">Jossbell</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-[#29232B]">{profile?.fullName || user?.email}</p>
            <p className="text-xs text-[#6b5f58]">Estudiante</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAD9E8]/30 text-[#B77DAE] font-bold text-xs">
            {user?.email?.charAt(0) || 'E'}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#EAD9E8] bg-white text-[#6b5f58] text-sm hover:bg-[#FDF2F0] hover:text-[#B77DAE] transition-colors"
            title={t('common.logout')}
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">{t('common.logout')}</span>
          </button>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
